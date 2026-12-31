import { NextResponse } from 'next/server';
import { z } from 'zod';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { sessionHash } from '@/lib/analytics';
import { gatewayAvailable } from '@/features/assistant/model';
import { looksLikeInjection, sanitizeUserText } from '@/features/assistant/guardrails';
import { runAssistantText, streamAssistant } from '@/features/assistant/run';
import { logAssistantEvent } from '@/features/assistant/log';
import { getSupabaseAdmin } from '@/lib/data';

export const runtime = 'nodejs';
export const maxDuration = 30;

const BodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(40),
  locale: z.enum(['fr', 'en', 'ar']).default('fr'),
  stream: z.boolean().optional()
});

export async function POST(req: Request) {
  if (await rateLimitedDurable(`assistant:${clientIp(req)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const messages = parsed.data.messages.map((item) => ({ ...item, content: sanitizeUserText(item.content) }));
  const last = [...messages].reverse().find((item) => item.role === 'user')?.content ?? '';
  const sessionKey = sessionHash({ ip: clientIp(req), ua: req.headers.get('user-agent') });
  const ctx = { locale: parsed.data.locale, channel: 'web' as const, sessionKey };

  if (looksLikeInjection(last) || !gatewayAvailable() || parsed.data.stream === false) {
    const result = await runAssistantText(messages, ctx);
    await persistConversation(sessionKey, parsed.data.locale, messages, result.text);
    return NextResponse.json(result);
  }

  try {
    const result = streamAssistant(messages, ctx);
    await logAssistantEvent({ channel: 'web', sessionKey, locale: parsed.data.locale, event: 'stream_start' });
    return result.toTextStreamResponse();
  } catch (error) {
    console.error('[assistant-stream]', error);
    const result = await runAssistantText(messages, ctx);
    return NextResponse.json(result);
  }
}

async function persistConversation(
  sessionKey: string,
  locale: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
  reply: string
) {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  await admin.from('ai_conversations').insert({
    channel: 'web',
    language: locale,
    session_key: sessionKey,
    locale,
    messages: [...messages, { role: 'assistant', content: reply, at: new Date().toISOString() }]
  });
}
