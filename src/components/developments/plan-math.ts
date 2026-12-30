/**
 * Helpers de locale et maths du plan de paiement — aucun contenu de
 * démonstration. Les programmes proviennent exclusivement de Supabase
 * (`developer_projects` is_demo=false) via `getDeveloperProjects()`.
 */

import { FALLBACK_RATES } from '@/lib/constants';

export type DevLocale = 'fr' | 'en' | 'ar';
export type DevMarket = 'MA' | 'AE';
export type CalculatorPlanId = '60/40' | '70/30' | '80/20';

export const MOROCCO_FEE_RATE = 0.066;
export const DUBAI_DLD_RATE = 0.04;
export const GOLDEN_VISA_AED = 2_000_000;

export const CALCULATOR_PLANS: CalculatorPlanId[] = ['60/40', '70/30', '80/20'];

export function asDevLocale(locale: string): DevLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function nativeCurrency(market: DevMarket): 'MAD' | 'AED' {
  return market === 'MA' ? 'MAD' : 'AED';
}

export function madToAed(mad: number): number {
  return Math.round((mad / FALLBACK_RATES.MAD) * FALLBACK_RATES.AED);
}

export function aedToMad(aed: number): number {
  return Math.round((aed / FALLBACK_RATES.AED) * FALLBACK_RATES.MAD);
}

export interface PlanBreakdown {
  price: number;
  bookingPct: number;
  booking: number;
  constructionPct: number;
  construction: number;
  handoverPct: number;
  handover: number;
  moroccoFee: number;
  dubaiFee: number;
  moroccoAllIn: number;
  dubaiAllIn: number;
}

export function splitPlan(plan: CalculatorPlanId): { during: number; handover: number } {
  if (plan === '70/30') return { during: 70, handover: 30 };
  if (plan === '80/20') return { during: 80, handover: 20 };
  return { during: 60, handover: 40 };
}

export function computePaymentPlan(
  price: number,
  plan: CalculatorPlanId,
  bookingPct: number,
  market: DevMarket
): PlanBreakdown {
  const { during, handover } = splitPlan(plan);
  const safeBooking = Math.min(Math.max(bookingPct, 10), Math.min(20, during));
  const constructionPct = during - safeBooking;
  const booking = Math.round(price * (safeBooking / 100));
  const construction = Math.round(price * (constructionPct / 100));
  const handoverAmt = price - booking - construction;
  const priceMad = market === 'MA' ? price : aedToMad(price);
  const priceAed = market === 'AE' ? price : madToAed(price);
  const moroccoFee = Math.round(priceMad * MOROCCO_FEE_RATE);
  const dubaiFee = Math.round(priceAed * DUBAI_DLD_RATE);
  return {
    price,
    bookingPct: safeBooking,
    booking,
    constructionPct,
    construction,
    handoverPct: handover,
    handover: handoverAmt,
    moroccoFee,
    dubaiFee,
    moroccoAllIn: priceMad + moroccoFee,
    dubaiAllIn: priceAed + dubaiFee
  };
}
