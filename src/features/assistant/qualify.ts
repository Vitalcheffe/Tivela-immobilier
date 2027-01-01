import { computeLeadScore, scoreBand, type LeadSignals } from '@/lib/lead-score';
import type { LeadProfile } from '@/lib/types';
import type { AssistantLocale } from './language';

export interface QualificationInput {
  budget?: number | null;
  currency?: 'MAD' | 'AED' | 'EUR' | 'USD' | null;
  city?: string | null;
  purpose?: 'live' | 'invest' | 'golden-visa' | 'both' | null;
  timeline?: 'immediate' | '6m' | '12m' | 'exploring' | null;
  financing?: 'cash' | 'mortgage' | 'unknown' | null;
  residence?: 'resident' | 'mre' | 'gulf' | 'europe' | 'investor' | null;
  hasContact?: boolean;
  messageCount?: number;
  listingSlug?: string | null;
}

export function profileFromResidence(residence: QualificationInput['residence'], purpose: QualificationInput['purpose']): LeadProfile | null {
  if (residence === 'mre' || residence === 'gulf' || residence === 'europe' || residence === 'resident' || residence === 'investor') {
    return residence;
  }
  if (purpose === 'invest' || purpose === 'golden-visa') return 'investor';
  return null;
}

export function qualificationSignals(input: QualificationInput): LeadSignals {
  return {
    budget: input.budget ?? null,
    currency: input.currency ?? null,
    profile: profileFromResidence(input.residence, input.purpose),
    timeline: input.timeline ?? null,
    cityMatch: Boolean(input.city),
    hasPropertyInterest: Boolean(input.listingSlug),
    hasContact: Boolean(input.hasContact),
    messageCount: input.messageCount ?? 1
  };
}

export function scoreQualification(input: QualificationInput) {
  const signals = qualificationSignals(input);
  const score = computeLeadScore(signals);
  return { score, band: scoreBand(score), signals };
}

export function qualificationSummary(input: QualificationInput, locale: AssistantLocale): string {
  const bits = [
    input.purpose ? `purpose=${input.purpose}` : null,
    input.city ? `city=${input.city}` : null,
    input.budget ? `budget=${input.budget} ${input.currency ?? ''}`.trim() : null,
    input.timeline ? `timeline=${input.timeline}` : null,
    input.financing ? `financing=${input.financing}` : null,
    input.residence ? `residence=${input.residence}` : null,
    input.listingSlug ? `listing=${input.listingSlug}` : null
  ].filter(Boolean);
  if (bits.length === 0) {
    return locale === 'en' ? 'Qualification still incomplete.' : locale === 'ar' ? 'التأهيل ما زال ناقصاً.' : 'Qualification encore incomplète.';
  }
  return bits.join(' · ');
}
