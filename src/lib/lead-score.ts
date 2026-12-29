import { convert } from './currency';
import { FALLBACK_RATES } from './constants';
import type { CurrencyCode, LeadProfile } from './types';

/**
 * Lead Score Tivela (0–100) — pondérations documentées, côté serveur uniquement.
 * budget (25) + horizon (15) + profil (10) + adéquation ville (10)
 * + bien ciblé (10) + coordonnées (15) + engagement (10) + devise explicite (5).
 */

export interface LeadSignals {
  budget?: number | null;
  currency?: CurrencyCode | null;
  profile?: LeadProfile | null;
  timeline?: 'immediate' | '6m' | '12m' | 'exploring' | null;
  cityMatch?: boolean;
  hasPropertyInterest?: boolean;
  hasContact?: boolean;
  messageCount?: number;
}

export function computeLeadScore(s: LeadSignals): number {
  let score = 0;

  if (s.budget && s.currency) {
    const mad = convert(s.budget, s.currency, 'MAD', FALLBACK_RATES);
    if (mad >= 8_000_000) score += 25;
    else if (mad >= 4_000_000) score += 18;
    else if (mad >= 2_000_000) score += 10;
    else score += 5;
  }
  if (s.timeline === 'immediate') score += 15;
  else if (s.timeline === '6m') score += 10;
  else if (s.timeline === '12m') score += 5;

  if (s.profile === 'gulf' || s.profile === 'mre' || s.profile === 'europe' || s.profile === 'investor') score += 10;
  else if (s.profile === 'resident') score += 6;

  if (s.cityMatch) score += 10;
  if (s.hasPropertyInterest) score += 10;
  if (s.hasContact) score += 15;
  if ((s.messageCount ?? 0) >= 3) score += 10;
  else if ((s.messageCount ?? 0) === 2) score += 4;
  if (s.currency && !s.budget) score += 5;

  return Math.max(0, Math.min(100, score));
}

export function scoreBand(score: number): 'hot' | 'warm' | 'cold' {
  if (score >= 70) return 'hot';
  if (score >= 40) return 'warm';
  return 'cold';
}
