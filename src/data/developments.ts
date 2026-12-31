/**
 * Hub vitrine des programmes off-plan et neufs Tivela — Maroc ↔ Émirats arabes unis.
 * Fiches de démonstration, prix et rendements indicatifs, remplaçables depuis le catalogue.
 * Photographies : uniquement les visuels architecturaux déjà présents dans `/public/media/editorial`.
 */

import { FALLBACK_RATES } from '@/lib/constants';

export type DevLocale = 'fr' | 'en' | 'ar';
export type Localized = Record<DevLocale, string>;
export type DevMarket = 'MA' | 'AE';
export type PaymentPlanId = '60/40' | '70/30' | '80/20' | '1pct_monthly';
export type CalculatorPlanId = '60/40' | '70/30' | '80/20';
export type MarketFilter = 'all' | DevMarket;
export type PriceBand = 'all' | 'under_5m' | '5_10m' | 'over_10m';
export type GoldenVisaFilter = 'all' | 'eligible';

export const SQFT_PER_SQM = 10.7639;
export const MOROCCO_FEE_RATE = 0.066;
export const DUBAI_DLD_RATE = 0.04;
export const GOLDEN_VISA_AED = 2_000_000;

export interface UnitAvailability {
  id: string;
  label: Localized;
  bedrooms: number;
  surfaceMin: number;
  surfaceMax: number;
  total: number;
  available: number;
  fromPriceMad: number;
  fromPriceAed: number;
}

export interface GalleryImage {
  src: string;
  alt: Localized;
}

export interface Development {
  slug: string;
  market: DevMarket;
  city: Localized;
  neighborhood: Localized;
  neighborhoodSlug: string;
  name: Localized;
  tagline: Localized;
  description: Localized;
  developer: string;
  delivery: string;
  paymentPlan: PaymentPlanId;
  startingPriceMad: number;
  startingPriceAed: number;
  surfaceMin: number;
  surfaceMax: number;
  bedroomsMin: number;
  bedroomsMax: number;
  projectedNetYield: number;
  goldenVisaEligible: boolean;
  neighborhoodMedianPerSqm: number;
  gallery: GalleryImage[];
  amenities: Localized[];
  units: UnitAvailability[];
  lat: number;
  lng: number;
  featured: boolean;
}

export interface DevelopmentFilters {
  market: MarketFilter;
  paymentPlan: 'all' | PaymentPlanId;
  goldenVisa: GoldenVisaFilter;
  priceBand: PriceBand;
}

export const EMPTY_FILTERS: DevelopmentFilters = {
  market: 'all',
  paymentPlan: 'all',
  goldenVisa: 'all',
  priceBand: 'all'
};

export const PAYMENT_PLANS: PaymentPlanId[] = ['60/40', '70/30', '80/20', '1pct_monthly'];
export const CALCULATOR_PLANS: CalculatorPlanId[] = ['60/40', '70/30', '80/20'];

export function asDevLocale(locale: string): DevLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function loc(locale: DevLocale, value: Localized): string {
  return value[locale];
}

export function madToAed(mad: number): number {
  return Math.round((mad / FALLBACK_RATES.MAD) * FALLBACK_RATES.AED);
}

export function aedToMad(aed: number): number {
  return Math.round((aed / FALLBACK_RATES.AED) * FALLBACK_RATES.MAD);
}

export function aedSqftToAedSqm(aedPerSqft: number): number {
  return Math.round(aedPerSqft * SQFT_PER_SQM);
}

export function nativeCurrency(market: DevMarket): 'MAD' | 'AED' {
  return market === 'MA' ? 'MAD' : 'AED';
}

export function startingPriceNative(dev: Development): number {
  return dev.market === 'MA' ? dev.startingPriceMad : dev.startingPriceAed;
}

export function pricePerSqm(dev: Development): number {
  return Math.round(startingPriceNative(dev) / dev.surfaceMin);
}

export function medianDeltaPct(dev: Development): number {
  const psm = pricePerSqm(dev);
  return ((psm - dev.neighborhoodMedianPerSqm) / dev.neighborhoodMedianPerSqm) * 100;
}

export function availableUnits(dev: Development): number {
  return dev.units.reduce((sum, unit) => sum + unit.available, 0);
}

export function totalUnits(dev: Development): number {
  return dev.units.reduce((sum, unit) => sum + unit.total, 0);
}

export function getDevelopmentBySlug(slug: string): Development | undefined {
  return developments.find((item) => item.slug === slug);
}

export function filterDevelopments(list: Development[], filters: DevelopmentFilters): Development[] {
  return list.filter((dev) => {
    if (filters.market !== 'all' && dev.market !== filters.market) return false;
    if (filters.paymentPlan !== 'all' && dev.paymentPlan !== filters.paymentPlan) return false;
    if (filters.goldenVisa === 'eligible' && !dev.goldenVisaEligible) return false;
    if (filters.priceBand === 'under_5m' && dev.startingPriceMad >= 5_000_000) return false;
    if (filters.priceBand === '5_10m' && (dev.startingPriceMad < 5_000_000 || dev.startingPriceMad >= 10_000_000)) {
      return false;
    }
    if (filters.priceBand === 'over_10m' && dev.startingPriceMad < 10_000_000) return false;
    return true;
  });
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

function img(src: string, fr: string, en: string, ar: string): GalleryImage {
  return { src, alt: { fr, en, ar } };
}

export const developments: Development[] = [];
