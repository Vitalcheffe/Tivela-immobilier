import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { data, error } = await admin
    .from('notifications')
    .select('id, kind, title, body, href, read_at, created_at')
    .eq('user_id', actor.userId)
    .order('created_at', { ascending: false })
    .limit(40);
  if (error) {
    if (/notifications|schema cache|does not exist/i.test(error.message)) {
      return NextResponse.json({ ok: true, pending_migration: true, notifications: [] });
    }
    return jsonError('server_error', 500);
  }
  return NextResponse.json({
    ok: true,
    notifications: data ?? [],
    unread: (data ?? []).filter((row) => !row.read_at).length
  });
}

export async function PATCH(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = z.object({ id: z.string().uuid().optional(), all: z.boolean().optional() }).safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const now = new Date().toISOString();
  let query = admin.from('notifications').update({ read_at: now }).eq('user_id', actor.userId).is('read_at', null);
  if (parsed.data.id) query = query.eq('id', parsed.data.id);
  const { error } = await query;
  if (error) return jsonError('server_error', 500);
  return NextResponse.json({ ok: true });
}
