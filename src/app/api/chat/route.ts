import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runConcierge } from '@/lib/chat-engine';
import { saveLead } from '@/lib/leads';
import { getDemoProperty, getPreviewDemo, getProperty } from '@/lib/data';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const BodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(40),
  propertySlug: z.string().min(1).max(120).optional(),
  previewSlug: z.string().min(1).max(120).optional(),
  previewToken: z.string().min(1).max(120).optional()
});

export async function POST(req: Request) {
  if (await rateLimitedDurable(`chat:${clientIp(req)}`, 20, 10 * 60 * 1000)) {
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
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  let propertySlug = parsed.data.propertySlug;
  let isPreviewDemo = false;

  if (parsed.data.previewSlug) {
    const demo = await getPreviewDemo(parsed.data.previewSlug);
    if (!demo || !parsed.data.previewToken || parsed.data.previewToken !== demo.token) {
      return NextResponse.json({ error: 'invalid_preview' }, { status: 403 });
    }
    propertySlug = demo.property_slug;
    isPreviewDemo = true;
    const demoProperty = await getDemoProperty(propertySlug);
    if (!demoProperty) return NextResponse.json({ error: 'unknown_property' }, { status: 404 });
  } else if (propertySlug) {
    const property = await getProperty(propertySlug);
    if (!property) return NextResponse.json({ error: 'unknown_property' }, { status: 404 });
  }

  try {
    const result = await runConcierge(parsed.data.messages, propertySlug ? { propertySlug } : undefined);
    const engine = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.XAI_API_KEY ? 'llm' : 'fallback';

    if (result.signals.lead_score >= 25) {
      const lastUser = [...parsed.data.messages].reverse().find((m) => m.role === 'user')?.content ?? '';
      void saveLead({
        interest: lastUser.slice(0, 180),
        interest_property: propertySlug ?? null,
        source: parsed.data.previewSlug ? 'preview' : 'concierge',
        language: result.language,
        lead_score: result.signals.lead_score,
        summary: result.summary,
        signals: result.signals
      });
    }

    return NextResponse.json({ reply: result.reply, engine, language: result.language });
  } catch (e) {
    console.error('[chat]', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
