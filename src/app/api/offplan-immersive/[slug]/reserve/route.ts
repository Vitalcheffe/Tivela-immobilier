import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { saveLead } from '@/lib/leads';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { paymentsEnabled } from '@/lib/billing';
import { createDepositCheckout } from '@/features/offplan-immersive/deposit';
import { expireProgrammeOptions, loadPublicImmersive } from '@/features/offplan-immersive/store';
import { pushNotification } from '@/lib/notifications';

export const runtime = 'nodejs';

const Schema = z.object({
  lotId: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(160),
  phone: z.string().trim().min(6).max(30),
  locale: z.enum(['fr', 'en', 'ar']).optional()
});

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (await rateLimitedDurable(`offplan-reserve:${clientIp(req)}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const payload = await loadPublicImmersive(admin, slug);
  if (!payload) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  await expireProgrammeOptions(admin, payload.project.id);

  const lot = payload.lots.find((item) => item.id === parsed.data.lotId);
  if (!lot || lot.status !== 'disponible') return NextResponse.json({ error: 'unavailable' }, { status: 409 });

  const lead = await saveLead({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    interest: `reservation · ${payload.project.title} · ${lot.code}`,
    interest_property: slug,
    source: 'rdv',
    language: parsed.data.locale ?? 'fr'
  });

  const deposit = payload.project.reservation_deposit;
  const currency = (payload.project.reservation_currency || payload.project.currency || (payload.project.country === 'AE' ? 'AED' : 'MAD')) as
    | 'MAD'
    | 'AED'
    | 'EUR';
  const origin = process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma';
  let paymentStatus: 'not_required' | 'pending' | 'disabled' = 'not_required';
  let paymentUrl: string | null = null;

  if (deposit && deposit > 0) {
    if (!paymentsEnabled()) {
      paymentStatus = 'disabled';
    } else {
      const checkout = await createDepositCheckout({
        amount: deposit,
        currency: currency === 'AED' || currency === 'EUR' ? currency : 'MAD',
        email: parsed.data.email,
        successUrl: `${origin}/${parsed.data.locale ?? 'fr'}/programmes/${slug}?reserve=success`,
        cancelUrl: `${origin}/${parsed.data.locale ?? 'fr'}/programmes/${slug}?reserve=cancel`,
        label: `Acompte ${payload.project.title} ${lot.code}`
      });
      paymentUrl = checkout.url;
      paymentStatus = checkout.url ? 'pending' : 'disabled';
    }
  }

  const inserted = await admin
    .from('programme_reservations')
    .insert({
      project_id: payload.project.id,
      lot_id: lot.id,
      lead_id: lead.id ?? null,
      buyer_name: parsed.data.name,
      buyer_email: parsed.data.email,
      buyer_phone: parsed.data.phone,
      status: 'requested',
      deposit_amount: deposit,
      deposit_currency: currency,
      payment_status: paymentStatus,
      payment_url: paymentUrl
    })
    .select('id')
    .single();
  if (inserted.error || !inserted.data) return NextResponse.json({ error: 'server_error' }, { status: 500 });

  await pushNotification({
    userId: payload.project.developer_user_id,
    kind: 'programme_reservation',
    title: `Réservation ${lot.code}`,
    body: `${parsed.data.name} · ${payload.project.title}`,
    href: '/workspace/promoteur'
  });

  return NextResponse.json({
    ok: true,
    reservationId: inserted.data.id,
    paymentUrl,
    paymentsEnabled: paymentsEnabled(),
    paymentStatus
  });
}
