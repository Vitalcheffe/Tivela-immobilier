import { NextResponse } from 'next/server';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { getSupabaseAdmin } from '@/lib/data';
import { isLiveStore } from '@/lib/rbac-store';
import { leadScopeForActor } from '@/lib/lead-scope';
import { isLeadStatus } from '@/lib/lead-pipeline';
import { recordLeadEvent } from '@/lib/notifications';

export const runtime = 'nodejs';

/**
 * Leads visibles par les rôles commerciaux.
 * Admin : tous. Agence : assigned_agency_id. Agent indépendant : assigned_user_id.
 * Les leads non assignés restent dans la console admin.
 * Contacts masqués : aucun numéro ni e-mail complet ne sort de cette route.
 */
export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);

    const scope = leadScopeForActor(actor);
    if (scope.kind === 'none') return jsonError('forbidden', 403);

    if (!isLiveStore()) {
      return NextResponse.json({ ok: true, mode: actor.mode, leads: [] });
    }

    const admin = getSupabaseAdmin();
    if (!admin) return NextResponse.json({ ok: true, mode: actor.mode, leads: [] });

    let query = admin
      .from('leads')
      .select(
        'id, created_at, name, phone, email, budget, currency, profile, interest, interest_property, source, language, lead_score, status, assigned_agency_id, assigned_user_id, first_touched_at, score_band, score_reason, suggested_reply, notes'
      )
      .order('created_at', { ascending: false })
      .limit(200);

    if (scope.kind === 'agency') query = query.eq('assigned_agency_id', scope.agencyId);
    if (scope.kind === 'user') query = query.eq('assigned_user_id', scope.userId);

    let { data, error } = await query;
    if (error && /score_band|score_reason|suggested_reply|notes/i.test(error.message)) {
      let fallback = admin
        .from('leads')
        .select(
          'id, created_at, name, phone, email, budget, currency, profile, interest, interest_property, source, language, lead_score, status, assigned_agency_id, assigned_user_id, first_touched_at'
        )
        .order('created_at', { ascending: false })
        .limit(200);
      if (scope.kind === 'agency') fallback = fallback.eq('assigned_agency_id', scope.agencyId);
      if (scope.kind === 'user') fallback = fallback.eq('assigned_user_id', scope.userId);
      const retry = await fallback;
      data = (retry.data ?? []).map((row) => ({ ...row, score_band: null, score_reason: null, suggested_reply: null, notes: null }));
      error = retry.error;
    }

    if (error) return jsonError('server_error', 500);

    const leads = (data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id ?? ''),
      created_at: String(row.created_at ?? ''),
      name: (row.name as string | null) ?? null,
      phone_masked: maskPhone((row.phone as string | null) ?? null),
      email_masked: maskEmail((row.email as string | null) ?? null),
      budget: row.budget === null || row.budget === undefined ? null : Number(row.budget),
      currency: (row.currency as string | null) ?? null,
      profile: (row.profile as string | null) ?? null,
      interest: (row.interest as string | null) ?? null,
      interest_property: (row.interest_property as string | null) ?? null,
      source: String(row.source ?? ''),
      language: String(row.language ?? 'fr'),
      lead_score: Number(row.lead_score ?? 0),
      score_band: (row.score_band as string | null) ?? null,
      score_reason: (row.score_reason as string | null) ?? null,
      suggested_reply: (row.suggested_reply as string | null) ?? null,
      status: String(row.status ?? 'new'),
      first_touched_at: (row.first_touched_at as string | null) ?? null,
      notes: (row.notes as string | null) ?? null
    }));

    return NextResponse.json({ ok: true, mode: actor.mode, leads });
  } catch {
    return jsonError('server_error', 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    const scope = leadScopeForActor(actor);
    if (scope.kind === 'none') return jsonError('forbidden', 403);
    const body = (await req.json().catch(() => null)) as { id?: string; status?: string } | null;
    if (!body?.id || !body.status || !isLeadStatus(body.status)) return jsonError('invalid_body', 400);

    const admin = getSupabaseAdmin();
    if (!admin) return jsonError('store_unavailable', 503);
    const { data: lead } = await admin
      .from('leads')
      .select('id, assigned_agency_id, assigned_user_id, status')
      .eq('id', body.id)
      .maybeSingle();
    if (!lead) return jsonError('not_found', 404);
    if (scope.kind === 'agency' && lead.assigned_agency_id !== scope.agencyId) return jsonError('forbidden', 403);
    if (scope.kind === 'user' && lead.assigned_user_id !== scope.userId) return jsonError('forbidden', 403);

    const patch: Record<string, unknown> = { status: body.status };
    if (lead.status === 'new' && body.status !== 'new') patch.first_touched_at = new Date().toISOString();
    const updated = await admin.from('leads').update(patch).eq('id', body.id);
    if (updated.error) {
      const retry = await admin.from('leads').update({ status: body.status }).eq('id', body.id);
      if (retry.error) return jsonError('server_error', 500);
    }
    await recordLeadEvent({
      leadId: body.id,
      actorUserId: actor.userId,
      kind: 'status',
      fromStatus: String(lead.status ?? ''),
      toStatus: body.status
    });
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError('server_error', 500);
  }
}

function maskPhone(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 3) return null;
  return `••• ••• •${digits.slice(-2)}`;
}

function maskEmail(email: string | null): string | null {
  if (!email || !email.includes('@')) return null;
  const [local, domain] = email.split('@');
  if (!local || !domain) return null;
  return `${local[0]}•••@${domain}`;
}
