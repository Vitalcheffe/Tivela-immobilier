import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveActor } from '@/lib/rbac-auth';
import { createCheckout } from '@/lib/payments';
import { paymentsEnabled } from '@/lib/billing';
import type { PlanId } from '@/lib/pricing';

export const runtime = 'nodejs';

const BodySchema = z.object({
  plan: z.enum(['agent_independant', 'agence_pro', 'agence_elite', 'promoteur', 'pack_mise_en_scene', 'lead_unlock']),
  interval: z.enum(['monthly', 'annual', 'once']),
  currency: z.enum(['MAD', 'AED', 'EUR']).default('MAD'),
  provider: z.enum(['stripe', 'cmi']).optional()
});

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor?.email) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  if (!paymentsEnabled()) {
    return NextResponse.json({ ok: true, paymentsEnabled: false, reason: 'payments_disabled' });
  }
  const origin = process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma';
  const result = await createCheckout(
    {
      plan: parsed.data.plan as PlanId,
      interval: parsed.data.interval,
      currency: parsed.data.currency,
      email: actor.email,
      successUrl: `${origin}/fr/workspace?billing=success`,
      cancelUrl: `${origin}/fr/tarifs`
    },
    parsed.data.provider
  );
  return NextResponse.json({ ok: true, ...result });
}
