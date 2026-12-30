import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import type { CurrencyCode, RateTable } from '@/lib/types';
import { intlTag, type BudgetTier, type HubFilter, type OffMarketCurrency, type OffMarketLocale, type TicketFilter } from './locale';

export interface LocalizedText {
  fr: string;
  en: string;
  ar: string;
}

export interface ComparableRow {
  label: LocalizedText;
  value: LocalizedText;
}

export interface OffMarketDossier {
  id: string;
  slug: string;
  hub: Exclude<HubFilter, 'all'>;
  image: string;
  gallery: string[];
  price: number;
  currency: CurrencyCode;
  yieldNet: number;
  surfaceMin: number;
  surfaceMax: number;
  bedrooms: number;
  title: LocalizedText;
  teaser: LocalizedText;
  city: LocalizedText;
  district: LocalizedText;
  typology: LocalizedText;
  address: LocalizedText;
  floorplans: LocalizedText;
  motivation: LocalizedText;
  specs: LocalizedText[];
  corridorLow: number;
  corridorHigh: number;
  comparables: ComparableRow[];
  diligence: LocalizedText[];
}

export const OFF_MARKET_DOSSIERS: OffMarketDossier[] = [];

export function pickText(locale: OffMarketLocale, value: LocalizedText): string {
  return value[locale];
}

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: OffMarketCurrency,
  rates: RateTable = FALLBACK_RATES
): number {
  return convert(amount, from, to, rates);
}

export function formatVaultPrice(
  amount: number,
  from: CurrencyCode,
  to: OffMarketCurrency,
  locale: OffMarketLocale,
  rates: RateTable = FALLBACK_RATES
): string {
  const converted = convertAmount(amount, from, to, rates);
  const formatted = new Intl.NumberFormat(intlTag(locale), {
    maximumFractionDigits: converted >= 1_000_000 ? 1 : 0,
    minimumFractionDigits: 0
  }).format(converted >= 1_000_000 ? converted / 1_000_000 : converted);
  if (converted >= 1_000_000) {
    if (locale === 'fr') return `${formatted} M ${to}`;
    if (locale === 'ar') return `${formatted} مليون ${to}`;
    return `${formatted}M ${to}`;
  }
  return `${formatted} ${to}`;
}

export function ticketBandMad(amount: number, currency: CurrencyCode, rates: RateTable = FALLBACK_RATES): TicketFilter {
  const mad = convert(amount, currency, 'MAD', rates);
  if (mad < 20_000_000) return 'core';
  if (mad < 40_000_000) return 'prime';
  return 'trophy';
}

export function matchesTicket(
  dossier: OffMarketDossier,
  ticket: TicketFilter,
  rates: RateTable = FALLBACK_RATES
): boolean {
  if (ticket === 'all') return true;
  return ticketBandMad(dossier.price, dossier.currency, rates) === ticket;
}

export function budgetTiersFor(): { id: BudgetTier; madMin: number; madMax: number | null }[] {
  return [
    { id: 'core', madMin: 5_000_000, madMax: 15_000_000 },
    { id: 'prime', madMin: 15_000_000, madMax: 40_000_000 },
    { id: 'trophy', madMin: 40_000_000, madMax: null }
  ];
}

export function formatBudgetTier(
  tier: BudgetTier,
  currency: OffMarketCurrency,
  locale: OffMarketLocale,
  rates: RateTable = FALLBACK_RATES
): string {
  const band = budgetTiersFor().find((item) => item.id === tier);
  if (!band) return tier;
  const min = convert(band.madMin, 'MAD', currency, rates);
  const max = band.madMax == null ? null : convert(band.madMax, 'MAD', currency, rates);
  const fmt = (value: number) =>
    new Intl.NumberFormat(intlTag(locale), { maximumFractionDigits: 0 }).format(Math.round(value / 1_000_000));
  if (max == null) {
    if (locale === 'fr') return `${fmt(min)} M+ ${currency}`;
    if (locale === 'ar') return `${fmt(min)} مليون+ ${currency}`;
    return `${fmt(min)}M+ ${currency}`;
  }
  if (locale === 'fr') return `${fmt(min)}–${fmt(max)} M ${currency}`;
  if (locale === 'ar') return `${fmt(min)}–${fmt(max)} مليون ${currency}`;
  return `${fmt(min)}–${fmt(max)}M ${currency}`;
}
