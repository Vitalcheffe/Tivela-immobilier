import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { missingRelation } from '@/lib/supply-store';
import { listProjectPayments, markStepPaid } from '@/features/developer/payments';

export const runtime = 'nodejs';

/* ------------------------------------------------------------------ */
/* Encaissements d'un programme promoteur.                             */
/* GET   → échéanciers par acheteur + totaux (collecté, en attente,    */
/*         en retard).                                                 */
/* PATCH → marque une étape payée / repasse en attente.                */
/* ------------------------------------------------------------------ */

async function guard(req: Request, id: string) {
  const actor = await resolveActor(req);
  if (!actor) return { error: jsonError('unauthorized', 401) };
  if (actor.role !== 'developer') return { error: jsonError('forbidden', 403) };
  const admin = getSupabaseAdmin();
  if (!admin) return { error: jsonError('store_unavailable', 503) };
  const { data: owned, error } = await admin
    .from('developer_projects')
    .select('id, developer_user_id')
    .eq('id', id)
    .maybeSingle();
  if (error && missingRelation(error.message)) return { error: jsonError('migration_required', 503) };
  if (!owned || owned.developer_user_id !== actor.userId) return { error: jsonError('not_found', 404) };
  return { admin };
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gate = await guard(req, id);
  if ('error' in gate && gate.error) return gate.error;
  if (!('admin' in gate) || !gate.admin) return jsonError('store_unavailable', 503);

  try {
    const summary = await listProjectPayments(gate.admin, id);
    return NextResponse.json({ ok: true, ...summary });
  } catch (error) {
    if (error instanceof Error && missingRelation(error.message)) {
      return NextResponse.json({ ok: true, buyers: [], collected: 0, pending: 0, late: 0, currency: 'MAD', pending_migration: true });
    }
    console.error('[payments-get]', error);
    return jsonError('server_error', 500);
  }
}

const PatchSchema = z.object({
  stepId: z.string().uuid(),
  paid: z.boolean()
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gate = await guard(req, id);
  if ('error' in gate && gate.error) return gate.error;
  if (!('admin' in gate) || !gate.admin) return jsonError('store_unavailable', 503);

  const body = await req.json().catch(() => null);
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) return jsonError('invalid_body', 400);

  const ok = await markStepPaid(gate.admin, parsed.data.stepId, id, parsed.data.paid);
  if (!ok) return jsonError('server_error', 500);
  return NextResponse.json({ ok: true });
}
