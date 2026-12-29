import type { AdvisorLocale, AdvisorMessage } from '@/components/advisor/types';

export async function enhanceAdvisorReply(input: {
  locale: AdvisorLocale;
  messages: AdvisorMessage[];
  groundedReply: string;
  facts: Record<string, unknown>;
}): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const language = input.locale === 'ar' ? 'Arabic' : input.locale === 'en' ? 'English' : 'French';
  const system = [
    'You are the Tivela luxury real-estate advisor for Morocco and Dubai.',
    `Reply in ${language}, in a quiet editorial tone, 3 to 6 sentences.`,
    'Use ONLY the grounded facts and the draft reply. Never invent prices, yields, listings, or addresses.',
    'Keep every number identical to the facts. You may only improve phrasing and flow.',
    `GROUNDED FACTS: ${JSON.stringify(input.facts)}`,
    `DRAFT REPLY: ${input.groundedReply}`
  ].join('\n');

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || 'gpt-4o-mini',
        max_tokens: 380,
        temperature: 0.3,
        messages: [
          { role: 'system', content: system },
          ...input.messages.slice(-8).map((m) => ({ role: m.role, content: m.content }))
        ]
      }),
      signal: AbortSignal.timeout(12_000)
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    return text || null;
  } catch {
    return null;
  }
}
