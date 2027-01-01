import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { sanitizeDiasporaProgress } from '@/lib/diaspora/progress';

export const runtime = 'nodejs';

function missingDiaspora(message: string | undefined): boolean {
  return Boolean(message && /diaspora_progress|schema cache|does not exist/i.test(message));
}

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'buyer' && actor.role !== 'admin') return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: true, pending_migration: true, progress: null });
  const { data, error } = await admin.from('diaspora_progress').select('payload, updated_at').eq('user_id', actor.userId).maybeSingle();
  if (error) {
    if (missingDiaspora(error.message)) return NextResponse.json({ ok: true, pending_migration: true, progress: null });
    return jsonError('server_error', 500);
  }
  return NextResponse.json({
    ok: true,
    progress: data ? sanitizeDiasporaProgress({ ...(data.payload as object), updatedAt: data.updated_at }) : null
  });
}

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'buyer' && actor.role !== 'admin') return jsonError('forbidden', 403);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const progress = sanitizeDiasporaProgress(parsedBody.body);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { error } = await admin.from('diaspora_progress').upsert(
    {
      user_id: actor.userId,
      payload: progress,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id' }
  );
  if (error) {
    if (missingDiaspora(error.message)) return NextResponse.json({ ok: true, pending_migration: true, progress });
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, progress });
}
