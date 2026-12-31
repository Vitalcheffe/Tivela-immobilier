import { generateText, Output } from 'ai';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { extractSignals } from '@/lib/chat-engine';
import { ASSISTANT_MODEL, gatewayAvailable } from '@/features/assistant/model';
import { deterministicLeadInsight } from './band';

const InsightSchema = z.object({
  band: z.enum(['hot', 'warm', 'cold']),
  reason: z.string().min(8).max(280),
  suggestedReply: z.string().min(8).max(500)
});

export async function enrichLeadScore(leadId: string): Promise<void> {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  const { data } = await admin
    .from('leads')
    .select('id, name, interest, notes, budget, currency, profile, language, lead_score, phone, email')
    .eq('id', leadId)
    .maybeSingle();
  if (!data) return;

  const locale = data.language === 'en' || data.language === 'ar' ? data.language : 'fr';
  const signals = extractSignals([{ role: 'user', content: [data.interest, data.notes, data.budget, data.profile].filter(Boolean).join(' ') }]);
  signals.hasContact = Boolean(data.phone || data.email);
  signals.budget = data.budget ? Number(data.budget) : signals.budget;
  const fallback = deterministicLeadInsight(signals, locale);

  let insight = fallback;
  if (gatewayAvailable()) {
    try {
      const { output } = await generateText({
        model: ASSISTANT_MODEL,
        output: Output.object({ schema: InsightSchema }),
        prompt: [
          'Classe ce lead immobilier Tivela. N’invente aucun fait absent.',
          `Langue de réponse : ${locale}.`,
          `Score déterministe : ${fallback.score}/100 (${fallback.band}).`,
          `Nom : ${data.name ?? '—'}`,
          `Intérêt : ${data.interest ?? '—'}`,
          `Notes : ${data.notes ?? '—'}`,
          `Budget : ${data.budget ?? '—'} ${data.currency ?? ''}`,
          `Profil : ${data.profile ?? '—'}`,
          'band hot/warm/cold, reason courte, suggestedReply pour l’agent.'
        ].join('\n')
      });
      if (output) insight = { ...fallback, band: output.band, reason: output.reason, suggestedReply: output.suggestedReply };
    } catch (error) {
      console.error('[lead-score-ai]', error);
    }
  }

  await admin
    .from('leads')
    .update({
      score_band: insight.band,
      score_reason: insight.reason,
      suggested_reply: insight.suggestedReply,
      lead_score: fallback.score
    })
    .eq('id', leadId);
}
