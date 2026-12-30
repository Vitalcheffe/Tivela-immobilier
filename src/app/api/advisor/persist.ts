import { getSupabaseAdmin } from '@/lib/data';
import { computeLeadScore } from '@/lib/lead-score';
import { sendLeadAlert } from '@/lib/notify';
import type { AdvisorLocale } from '@/components/advisor/types';

export interface AdvisorLeadRecord {
  name: string;
  phone?: string | null;
  email?: string | null;
  interest: string;
  locale: AdvisorLocale;
  budget?: number | null;
  summary: string;
}

export async function persistAdvisorLead(input: AdvisorLeadRecord): Promise<{ saved: boolean; id?: string }> {
  const score = computeLeadScore({
    budget: input.budget ?? null,
    currency: input.budget ? 'MAD' : null,
    hasContact: true,
    hasPropertyInterest: true,
    cityMatch: /casablanca|bouskoura|anfa|rabat|marrakech|tanger|dubai|dubaï/i.test(input.interest),
    messageCount: 3,
    profile: /invest|rendement|yield/i.test(input.interest) ? 'investor' : null
  });

  const row = {
    name: input.name,
    phone: input.phone ?? null,
    email: input.email ?? null,
    interest: input.interest.slice(0, 600),
    source: 'ai_advisor',
    language: input.locale,
    lead_score: score,
    status: 'new',
    notes: input.summary,
    budget: input.budget ?? null
  };

  const admin = getSupabaseAdmin();
  if (admin) {
    const first = await admin.from('leads').insert(row).select('id').single();
    if (!first.error && first.data) {
      await sendLeadAlert({
        name: input.name,
        phone: input.phone,
        email: input.email,
        score,
        source: 'ai_advisor',
        interest: input.interest,
        summary: input.summary
      });
      return { saved: true, id: first.data.id as string };
    }

    const fallback = await admin
      .from('leads')
      .insert({ ...row, source: 'concierge', notes: `ai_advisor | ${input.summary}` })
      .select('id')
      .single();
    if (!fallback.error && fallback.data) {
      await sendLeadAlert({
        name: input.name,
        phone: input.phone,
        email: input.email,
        score,
        source: 'ai_advisor',
        interest: input.interest,
        summary: input.summary
      });
      return { saved: true, id: fallback.data.id as string };
    }
    console.error('[advisor] lead insert error', first.error ?? fallback.error);
  }

  console.info('[advisor-lead-unstored]', JSON.stringify({ ...row, lead_score: score }));
  await sendLeadAlert({
    name: input.name,
    phone: input.phone,
    email: input.email,
    score,
    source: 'ai_advisor',
    interest: input.interest,
    summary: input.summary
  });
  return { saved: false };
}
