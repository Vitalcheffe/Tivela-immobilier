import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { leadScopeForActor } from '@/lib/lead-scope';
import { recordLeadEvent } from '@/lib/notifications';

export const runtime = 'nodejs';

async function scopedLead(req: Request, id: string) {
  const actor = await resolveActor(req);
  if (!actor) return { error: jsonError('unauthorized', 401) };
  const scope = leadScopeForActor(actor);
  if (scope.kind === 'none') return { error: jsonError('forbidden', 403) };
  const admin = getSupabaseAdmin();
  if (!admin) return { error: jsonError('store_unavailable', 503) };
  const { data: lead } = await admin
    .from('leads')
    .select('id, assigned_agency_id, assigned_user_id')
    .eq('id', id)
    .maybeSingle();
  if (!lead) return { error: jsonError('not_found', 404) };
  if (scope.kind === 'agency' && lead.assigned_agency_id !== scope.agencyId) return { error: jsonError('forbidden', 403) };
  if (scope.kind === 'user' && lead.assigned_user_id !== scope.userId) return { error: jsonError('forbidden', 403) };
  return { actor, admin, lead };
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scoped = await scopedLead(req, id);
  if ('error' in scoped && scoped.error) return scoped.error;
  const { admin } = scoped as { admin: NonNullable<ReturnType<typeof getSupabaseAdmin>> };
  const [notes, events] = await Promise.all([
    admin.from('lead_notes').select('id, body, author_user_id, created_at').eq('lead_id', id).order('created_at', { ascending: false }),
    admin.from('lead_events').select('id, kind, from_status, to_status, detail, created_at').eq('lead_id', id).order('created_at', { ascending: false })
  ]);
  return NextResponse.json({
    ok: true,
    notes: notes.data ?? [],
    events: events.data ?? []
  });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scoped = await scopedLead(req, id);
  if ('error' in scoped && scoped.error) return scoped.error;
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = z.object({ body: z.string().trim().min(1).max(2000) }).safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);
  const { actor, admin } = scoped as {
    actor: NonNullable<Awaited<ReturnType<typeof resolveActor>>>;
    admin: NonNullable<ReturnType<typeof getSupabaseAdmin>>;
  };
  const { data, error } = await admin
    .from('lead_notes')
    .insert({ lead_id: id, author_user_id: actor.userId, body: parsed.data.body })
    .select('id, body, created_at')
    .single();
  if (error) return jsonError('server_error', 500);
  await recordLeadEvent({ leadId: id, actorUserId: actor.userId, kind: 'note', detail: parsed.data.body.slice(0, 180) });
  return NextResponse.json({ ok: true, note: data }, { status: 201 });
}
