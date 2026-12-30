import { NextResponse } from 'next/server';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { setAdvisorZones } from './catalog';
import { z } from 'zod';
import type { AdvisorResponse } from '@/components/advisor/types';
import { buildCloserBrief, runDeterministicAdvisor, whatsappCloserUrl } from './engine';
import { enhanceAdvisorReply } from './llm';
import { persistAdvisorLead } from './persist';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const BodySchema = z
  .object({
    messages: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          content: z.string().min(1).max(2000)
        })
      )
      .min(1)
      .max(40),
    locale: z.enum(['fr', 'en', 'ar']),
    context: z
      .object({
        route: z.string().max(240).optional(),
        budget: z.number().positive().max(1_000_000_000).optional(),
        intent: z.enum(['buy', 'sell', 'invest', 'agency']).optional()
      })
      .optional(),
    lead: z
      .object({
        name: z.string().min(2).max(120),
        whatsapp: z.string().min(6).max(30).optional(),
        email: z.string().email().max(160).optional()
      })
      .optional()
  })
  .strict();

export async function POST(req: Request) {
  if (await rateLimitedDurable(`advisor:${clientIp(req)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body', details: parsed.error.flatten() }, { status: 400 });
  }

  const { messages, locale, context, lead } = parsed.data;
  if (lead && !lead.whatsapp && !lead.email) {
    return NextResponse.json({ error: 'missing_contact' }, { status: 400 });
  }

  try {
    setAdvisorZones((await getMarketZones()).map(toZoneMedian));
    const grounded = runDeterministicAdvisor(messages, locale, context);
    const llmReply = await enhanceAdvisorReply({
      locale,
      messages,
      groundedReply: grounded.reply,
      facts: grounded.facts
    });

    const estimateFact = grounded.facts.estimate as { low: number; high: number; currency: string } | undefined;
    const payload: AdvisorResponse = {
      reply: llmReply ?? grounded.reply,
      engine: llmReply ? 'llm' : 'deterministic',
      locale,
      cards: grounded.cards,
      links: grounded.links,
      offerLeadCapture: grounded.offerLeadCapture || Boolean(lead)
    };

    if (lead) {
      const brief = buildCloserBrief({
        locale,
        name: lead.name,
        intent: grounded.intent,
        zone: grounded.zone,
        budget: grounded.budget,
        surfaceSqm: grounded.surfaceSqm,
        estimate: estimateFact ?? null
      });
      const contactLine = [lead.whatsapp, lead.email].filter(Boolean).join(' · ');
      const closerBrief = contactLine ? `${brief}\n${contactLine}` : brief;
      const persisted = await persistAdvisorLead({
        name: lead.name,
        phone: lead.whatsapp ?? null,
        email: lead.email ?? null,
        interest: closerBrief,
        locale,
        budget: grounded.budget,
        summary: grounded.reply.slice(0, 280)
      });
      payload.whatsappUrl = whatsappCloserUrl(closerBrief);
      payload.saved = persisted.saved;
      payload.leadId = persisted.id ?? null;
      payload.offerLeadCapture = false;
      payload.cards = [];
      payload.links = [];
      payload.reply =
        locale === 'ar'
          ? `شكراً ${lead.name}. فُتح ملفك الخاص. يمكنكم متابعة الموجز عبر واتساب.`
          : locale === 'en'
            ? `Thank you ${lead.name}. Your private file is open. Continue the brief on WhatsApp.`
            : `Merci ${lead.name}. Votre dossier privé est ouvert. Poursuivez le brief sur WhatsApp.`;
    }

    return NextResponse.json(payload);
  } catch (e) {
    console.error('[advisor]', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
