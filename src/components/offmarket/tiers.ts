/**
 * Helpers d'affichage du coffre off-market — formatage des tickets et prix.
 * Relocalisés depuis l'ancien module de dossiers de démonstration (supprimé).
 */

import { convert } from '@/lib/currency';
import { FALLBACK_RATES } from '@/lib/constants';
import type { CurrencyCode, RateTable } from '@/lib/types';
import { intlTag, type BudgetTier, type OffMarketCurrency, type OffMarketLocale } from './locale';

export function pickText(locale: OffMarketLocale, value: Record<OffMarketLocale, string>): string {
  return value[locale];
}

/** Bandes de tickets du desk privé (critères de qualification de l'outil). */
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

export function formatVaultPrice(
  amount: number,
  from: CurrencyCode,
  to: OffMarketCurrency,
  locale: OffMarketLocale,
  rates: RateTable = FALLBACK_RATES
): string {
  const converted = convert(amount, from, to, rates);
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
