import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { loadActorPlan, paymentsEnabled } from '@/lib/billing';
import { availableProviders } from '@/lib/payments';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const plan = await loadActorPlan(actor.userId, actor.role, actor.agencyId);
  const admin = getSupabaseAdmin();
  let invoices: unknown[] = [];
  let subscription: unknown = null;
  if (admin) {
    const [invoiceRows, sub] = await Promise.all([
      admin
        .from('billing_invoices')
        .select('id, plan_id, amount_mad, currency, status, issued_at, paid_at')
        .eq('user_id', actor.userId)
        .order('issued_at', { ascending: false })
        .limit(24),
      admin
        .from('billing_subscriptions')
        .select('id, plan_id, status, interval, current_period_end, provider')
        .eq('user_id', actor.userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
    ]);
    invoices = invoiceRows.data ?? [];
    subscription = sub.data ?? null;
  }
  return NextResponse.json({
    ok: true,
    planId: plan.planId,
    limits: plan.limits,
    accountTier: plan.accountTier,
    subscription,
    invoices,
    paymentsEnabled: paymentsEnabled(),
    providers: availableProviders()
  });
}
