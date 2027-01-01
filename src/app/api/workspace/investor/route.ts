import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { sanitizeInvestorDesk } from '@/lib/investor/desk';

export const runtime = 'nodejs';

function missingInvestor(message: string | undefined): boolean {
  return Boolean(message && /investor_desk|schema cache|does not exist/i.test(message));
}

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'buyer' && actor.role !== 'admin') return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: true, pending_migration: true, desk: null });
  const { data, error } = await admin.from('investor_desk').select('payload, updated_at').eq('user_id', actor.userId).maybeSingle();
  if (error) {
    if (missingInvestor(error.message)) return NextResponse.json({ ok: true, pending_migration: true, desk: null });
    return jsonError('server_error', 500);
  }
  return NextResponse.json({
    ok: true,
    desk: data ? sanitizeInvestorDesk({ ...(data.payload as object), updatedAt: data.updated_at }) : null
  });
}

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'buyer' && actor.role !== 'admin') return jsonError('forbidden', 403);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const desk = sanitizeInvestorDesk(parsedBody.body);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { error } = await admin.from('investor_desk').upsert(
    {
      user_id: actor.userId,
      payload: desk,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id' }
  );
  if (error) {
    if (missingInvestor(error.message)) return NextResponse.json({ ok: true, pending_migration: true, desk });
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, desk });
}
