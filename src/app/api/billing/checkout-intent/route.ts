import { NextResponse } from 'next/server';
import { z } from 'zod';
import { SITE } from '@/lib/constants';
import { saveLead } from '@/lib/leads';
import { sendMetaCapiEvent } from '@/lib/meta/capi';
import {
  billedMad,
  getPlan,
  resolvePaymentLink,
  stripeSecretConfigured,
  type BillingInterval,
  type PlanId
} from '@/lib/pricing';

export const runtime = 'nodejs';

const PLAN_IDS = [
  'agent_independant',
  'agence_pro',
  'agence_elite',
  'promoteur',
  'pack_mise_en_scene',
  'lead_unlock'
] as const;

const BodySchema = z
  .object({
    plan: z.enum(PLAN_IDS),
    interval: z.enum(['monthly', 'annual', 'once']),
    currency: z.enum(['MAD', 'AED', 'EUR']),
    name: z.string().trim().min(2).max(120),
    company: z.string().trim().max(160).optional().nullable(),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().min(6).max(30),
    locale: z.enum(['fr', 'en', 'ar']).optional(),
    eventId: z.string().min(8).max(180).optional(),
    fbp: z.string().max(200).optional().nullable(),
    fbc: z.string().max(200).optional().nullable()
  })
  .superRefine((value, ctx) => {
    const plan = getPlan(value.plan);
    if (plan.subscription && value.interval === 'once') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'interval_mismatch', path: ['interval'] });
    }
    if (!plan.subscription && value.interval !== 'once') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'interval_mismatch', path: ['interval'] });
    }
  });

function clientIp(req: Request): string | undefined {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim();
  return req.headers.get('x-real-ip') ?? undefined;
}

const IDEMPOTENCY_TTL_MS = 15 * 60 * 1000;
const recentIntents = new Map<string, { expiresAt: number; payload: Record<string, unknown> }>();

function pruneIntents(now: number) {
  for (const [key, value] of recentIntents) {
    if (value.expiresAt <= now) recentIntents.delete(key);
  }
}

function intentKey(data: { eventId?: string; email: string; plan: string; interval: string }): string {
  if (data.eventId) return `event:${data.eventId}`;
  return `intent:${data.email.toLowerCase()}|${data.plan}|${data.interval}`;
}

function whatsappOnboardingUrl(input: {
  plan: PlanId;
  interval: BillingInterval;
  name: string;
  company?: string | null;
  confirmationId: string;
}): string {
  const phone = SITE.whatsappPhone.replace(/[^\d]/g, '');
  const company = input.company ? ` · ${input.company}` : '';
  const text = `Tivela VIP onboarding — ${input.plan} (${input.interval}) — ${input.name}${company} — ${input.confirmationId}`;
  const encoded = encodeURIComponent(text);
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const data = parsed.data;
  const now = Date.now();
  pruneIntents(now);
  const key = intentKey(data);
  const cached = recentIntents.get(key);
  if (cached && cached.expiresAt > now) {
    return NextResponse.json({ ...cached.payload, replayed: true });
  }

  const plan = getPlan(data.plan);
  const amountMad = billedMad(plan, data.interval);
  const confirmationId = `TVL-${Date.now().toString(36).toUpperCase()}`;
  const interest = [
    `Upgrade ${data.plan}`,
    data.interval,
    `${amountMad} MAD`,
    data.currency,
    data.company || null
  ]
    .filter(Boolean)
    .join(' · ')
    .slice(0, 600);

  try {
    const saved = await saveLead({
      name: data.company ? `${data.name} · ${data.company}` : data.name,
      phone: data.phone,
      email: data.email,
      interest,
      source: 'billing_upgrade',
      language: data.locale ?? 'fr',
      budget: amountMad,
      currency: 'MAD',
      lead_score: 90,
      summary: `${confirmationId} · ${interest}`,
      signals: {
        hasContact: true,
        timeline: 'immediate',
        cityMatch: true,
        messageCount: 1,
        budget: amountMad,
        currency: 'MAD'
      }
    });

    const eventId = data.eventId ?? `InitiateCheckout.${confirmationId}`;
    const customData = {
      content_name: data.plan,
      content_category: data.interval,
      value: amountMad,
      currency: 'MAD',
      confirmation_id: confirmationId
    };
    const user = {
      email: data.email,
      phone: data.phone,
      firstName: data.name,
      fbp: data.fbp,
      fbc: data.fbc,
      clientIpAddress: clientIp(req),
      clientUserAgent: req.headers.get('user-agent')
    };

    void sendMetaCapiEvent({
      eventName: 'InitiateCheckout',
      eventId,
      eventSourceUrl: req.headers.get('referer'),
      customData,
      user
    });
    void sendMetaCapiEvent({
      eventName: 'Lead',
      eventId: `Lead.${confirmationId}`,
      eventSourceUrl: req.headers.get('referer'),
      customData,
      user
    });

    const payload = {
      ok: true,
      confirmationId,
      saved: saved.saved,
      leadId: saved.id ?? null,
      plan: data.plan,
      interval: data.interval,
      currency: data.currency,
      amountMad,
      paymentUrl: resolvePaymentLink(data.plan, data.interval),
      stripeReady: stripeSecretConfigured(),
      whatsappUrl: whatsappOnboardingUrl({
        plan: data.plan,
        interval: data.interval,
        name: data.name,
        company: data.company,
        confirmationId
      })
    };
    recentIntents.set(key, { expiresAt: now + IDEMPOTENCY_TTL_MS, payload });
    return NextResponse.json(payload);
  } catch (error) {
    console.error('[billing/checkout-intent]', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
