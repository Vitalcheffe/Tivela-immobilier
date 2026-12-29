import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runConcierge } from '@/lib/chat-engine';
import { saveLead } from '@/lib/leads';

export const runtime = 'nodejs';

const BodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(40)
});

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

  try {
    const result = await runConcierge(parsed.data.messages);
    const engine = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.XAI_API_KEY ? 'llm' : 'fallback';

    // Sauvegarde asynchrone du lead (dès qu'il y a un score exploitable) — n'informe pas la réponse.
    if (result.signals.lead_score >= 25) {
      const lastUser = [...parsed.data.messages].reverse().find((m) => m.role === 'user')?.content ?? '';
      void saveLead({
        interest: lastUser.slice(0, 180),
        source: 'concierge',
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
