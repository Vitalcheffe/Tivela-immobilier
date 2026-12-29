import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import type { RateTable } from '@/lib/types';

export type PricingLocale = 'fr' | 'en' | 'ar';
export type PricingCurrency = 'MAD' | 'AED' | 'EUR';
export type BillingInterval = 'monthly' | 'annual' | 'once';
export type PlanId =
  | 'agent_independant'
  | 'agence_pro'
  | 'agence_elite'
  | 'promoteur'
  | 'pack_mise_en_scene'
  | 'lead_unlock';

export const PRICING_CURRENCIES: PricingCurrency[] = ['MAD', 'AED', 'EUR'];
export const ANNUAL_DISCOUNT = 0.2;
export const AGENCE_PRO_MONTHLY_MAD = 1490;
export const DEFAULT_COMMISSION_RATE = 0.025;
export const DEFAULT_SALE_PRICE_MAD = 8_000_000;

export interface PricingPlan {
  id: PlanId;
  monthlyMad: number | null;
  onceMad: number | null;
  recommended: boolean;
  seats: number | null;
  subscription: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  { id: 'agent_independant', monthlyMad: 490, onceMad: null, recommended: false, seats: 1, subscription: true },
  { id: 'agence_pro', monthlyMad: AGENCE_PRO_MONTHLY_MAD, onceMad: null, recommended: true, seats: 5, subscription: true },
  { id: 'agence_elite', monthlyMad: 3490, onceMad: null, recommended: false, seats: 15, subscription: true },
  { id: 'promoteur', monthlyMad: 9500, onceMad: null, recommended: false, seats: null, subscription: true }
];

export const ADDON_PLANS: PricingPlan[] = [
  { id: 'pack_mise_en_scene', monthlyMad: null, onceMad: 2900, recommended: false, seats: null, subscription: false },
  { id: 'lead_unlock', monthlyMad: null, onceMad: 890, recommended: false, seats: null, subscription: false }
];

export const ALL_PLANS: PricingPlan[] = [...PRICING_PLANS, ...ADDON_PLANS];

export function asPricingLocale(locale: string): PricingLocale {
  if (locale === 'en' || locale === 'ar') return locale;
  return 'fr';
}

export function isPricingCurrency(value: string): value is PricingCurrency {
  return value === 'MAD' || value === 'AED' || value === 'EUR';
}

export function getPlan(id: PlanId): PricingPlan {
  const plan = ALL_PLANS.find((item) => item.id === id);
  if (!plan) throw new Error(`unknown_plan:${id}`);
  return plan;
}

export function billedMad(plan: PricingPlan, interval: BillingInterval): number {
  if (!plan.subscription) return plan.onceMad ?? 0;
  const monthly = plan.monthlyMad ?? 0;
  if (interval === 'annual') return Math.round(monthly * 12 * (1 - ANNUAL_DISCOUNT));
  return monthly;
}

export function displayMonthlyMad(plan: PricingPlan, interval: BillingInterval): number {
  if (!plan.subscription) return plan.onceMad ?? 0;
  const monthly = plan.monthlyMad ?? 0;
  if (interval === 'annual') return Math.round(monthly * (1 - ANNUAL_DISCOUNT));
  return monthly;
}

export function convertFromMad(amountMad: number, currency: PricingCurrency, rates: RateTable = FALLBACK_RATES): number {
  return convert(amountMad, 'MAD', currency, rates);
}

export function formatPlanAmount(
  amountMad: number,
  currency: PricingCurrency,
  locale: string,
  rates: RateTable = FALLBACK_RATES
): string {
  const converted = convertFromMad(amountMad, currency, rates);
  const intlLocale = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const formatted = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(Math.round(converted));
  return `${formatted} ${currency}`;
}

export function yearsCoveredByCommission(salePriceMad: number, commissionRate: number, annualPlanMad: number): number {
  if (annualPlanMad <= 0) return 0;
  return (salePriceMad * commissionRate) / annualPlanMad;
}

const PLAN_ENV_KEY: Record<PlanId, string> = {
  agent_independant: 'AGENT_INDEPENDANT',
  agence_pro: 'AGENCE_PRO',
  agence_elite: 'AGENCE_ELITE',
  promoteur: 'PROMOTEUR',
  pack_mise_en_scene: 'PACK_MISE_EN_SCENE',
  lead_unlock: 'LEAD_UNLOCK'
};

function readPublicLink(prefix: string, plan: PlanId, interval: BillingInterval): string | null {
  const suffix = PLAN_ENV_KEY[plan];
  const intervalKey = interval === 'once' ? suffix : `${suffix}_${interval.toUpperCase()}`;
  const specific = process.env[`${prefix}${intervalKey}`]?.trim();
  if (specific) return specific;
  const generic = process.env[`${prefix}${suffix}`]?.trim();
  return generic || null;
}

export function resolvePaymentLink(plan: PlanId, interval: BillingInterval): string | null {
  return (
    readPublicLink('NEXT_PUBLIC_STRIPE_PAYMENT_LINK_', plan, interval) ||
    readPublicLink('NEXT_PUBLIC_CMI_PAYMENT_LINK_', plan, interval)
  );
}

export function stripeSecretConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}
