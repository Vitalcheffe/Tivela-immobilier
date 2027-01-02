import { NextResponse } from 'next/server';
import { z } from 'zod';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { resolveActor } from '@/lib/rbac-auth';
import { getSupabaseAdmin } from '@/lib/data';
import { saveLead } from '@/lib/leads';
import { bookVisit } from '@/features/visits/book';
import { logAssistantEvent } from '@/features/assistant/log';

export const runtime = 'nodejs';

/* ------------------------------------------------------------------ */
/* Actions des cartes interactives de l'assistant.                     */
/* Une seule route, zod strict, rate-limit dédié : réserver une visite,*/
/* laisser ses coordonnées, activer une alerte recherche.              */
/* L'IA n'exécute jamais ces actions elle-même : la carte le fait      */
/* directement (fiabilité), puis l'informe via une part data-action.    */
/* ------------------------------------------------------------------ */

const ActionSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('visit'),
    slotId: z.string().uuid(),
    listingSlug: z.string().min(1).max(120).optional(),
    name: z.string().min(2).max(120),
    email: z.string().email().optional(),
    phone: z.string().min(6).max(30).optional(),
    locale: z.enum(['fr', 'en', 'ar']).default('fr'),
    // Consentement vérifié côté serveur : la case doit être cochée sur la carte.
    consent: z.literal(true)
  }),
  z.object({
    kind: z.literal('lead'),
    name: z.string().min(2).max(120),
    email: z.string().email().optional(),
    phone: z.string().min(6).max(30).optional(),
    budget: z.number().positive().optional(),
    currency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional(),
    city: z.string().max(40).optional(),
    timeline: z.enum(['immediate', '6m', '12m', 'exploring']).optional(),
    message: z.string().max(600).optional(),
    locale: z.enum(['fr', 'en', 'ar']).default('fr'),
    consent: z.literal(true)
  }),
  z.object({
    kind: z.literal('alert'),
    city: z.string().max(40).optional(),
    category: z.enum(['villa', 'penthouse', 'terrain', 'off_plan']).optional(),
    maxPrice: z.number().positive().optional(),
    currency: z.enum(['MAD', 'AED']).optional(),
    email: z.string().email().optional(),
    locale: z.enum(['fr', 'en', 'ar']).default('fr')
  })
]);

export async function POST(req: Request) {
  if (await rateLimitedDurable(`assistant-action:${clientIp(req)}`, 12, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = ActionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const input = parsed.data;

  if (input.kind === 'visit') {
    if (!input.email && !input.phone) return NextResponse.json({ error: 'missing_contact' }, { status: 400 });
    const result = await bookVisit({
      slotId: input.slotId,
      listingSlug: input.listingSlug ?? null,
      name: input.name,
      email: input.email ?? null,
      phone: input.phone ?? null,
      locale: input.locale
    });
    await logAssistantEvent({ channel: 'web', locale: input.locale, event: result.ok ? 'visit_booked' : `visit_failed_${result.error}` });
    return NextResponse.json(result, { status: result.ok ? 200 : 409 });
  }

  if (input.kind === 'lead') {
    if (!input.email && !input.phone) return NextResponse.json({ error: 'missing_contact' }, { status: 400 });
    const saved = await saveLead({
      name: input.name,
      email: input.email ?? null,
      phone: input.phone ?? null,
      budget: input.budget ?? null,
      currency: input.currency ?? null,
      interest: input.message?.slice(0, 200) || 'Demande depuis l’assistant',
      source: 'assistant',
      language: input.locale,
      summary: [
        input.message || null,
        input.city ? `ville=${input.city}` : null,
        input.timeline ? `délai=${input.timeline}` : null,
        input.budget ? `budget=${input.budget} ${input.currency ?? ''}`.trim() : null
      ]
        .filter(Boolean)
        .join(' · ')
    });
    await logAssistantEvent({ channel: 'web', locale: input.locale, event: saved.saved ? 'lead_card_saved' : 'lead_card_failed' });
    return NextResponse.json({ ok: saved.saved, leadId: saved.id ?? null });
  }

  // kind === 'alert' : acheteur connecté → vraie recherche sauvegardée ;
  // sinon → lead « alerte » (un email suffit, un conseiller ou le cron prend le relais).
  const actor = await resolveActor(req).catch(() => null);
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  if (actor?.role === 'buyer') {
    const { data, error } = await admin
      .from('saved_searches')
      .insert({
        user_id: actor.userId,
        email: actor.email,
        city: input.city || null,
        category: input.category || null,
        max_price: input.maxPrice ?? null,
        currency: input.currency || null,
        active: true
      })
      .select('id')
      .single();
    if (error) return NextResponse.json({ error: 'server_error' }, { status: 500 });
    await logAssistantEvent({ channel: 'web', locale: input.locale, event: 'alert_saved_search' });
    return NextResponse.json({ ok: true, mode: 'saved_search', id: data.id });
  }

  if (!input.email) {
    return NextResponse.json({ error: 'email_required' }, { status: 400 });
  }
  const label = [
    input.city ? `ville=${input.city}` : null,
    input.category ? `type=${input.category}` : null,
    input.maxPrice ? `budget≤${input.maxPrice} ${input.currency ?? ''}`.trim() : null
  ]
    .filter(Boolean)
    .join(' · ');
  const saved = await saveLead({
    name: 'Alerte recherche',
    email: input.email,
    interest: `Alerte recherche${label ? ` (${label})` : ''}`,
    source: 'assistant',
    language: input.locale,
    summary: `Alerte activée depuis l'assistant${label ? ` — ${label}` : ''}`
  });
  await logAssistantEvent({ channel: 'web', locale: input.locale, event: saved.saved ? 'alert_lead_saved' : 'alert_lead_failed' });
  return NextResponse.json({ ok: saved.saved, mode: 'lead' });
}
