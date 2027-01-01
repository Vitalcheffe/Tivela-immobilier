import { FALLBACK_RATES } from './constants';
import type { CurrencyCode, RateTable } from './types';

/**
 * Devises temps réel — pivot USD.
 * Chaîne de résilience : /api/rates (open.er-api.com, cache 1h) → taux de secours statiques.
 * Toutes les valeurs affichées sur le site passent par convert()/formatPrice().
 */

export function convert(amount: number, from: CurrencyCode, to: CurrencyCode, rates: RateTable = FALLBACK_RATES): number {
  if (from === to) return amount;
  const usd = amount / (rates[from] || FALLBACK_RATES[from]);
  return usd * (rates[to] || FALLBACK_RATES[to]);
}

function intlLocale(locale: string): string {
  if (locale === 'ar') return 'ar-u-nu-latn';
  return locale === 'en' ? 'en-GB' : 'fr-FR';
}

export function formatPrice(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  locale = 'fr',
  rates: RateTable = FALLBACK_RATES,
  opts: { compact?: boolean } = {}
): string {
  const converted = convert(amount, from, to, rates);
  const useCompact = opts.compact ?? converted >= 1_000_000;
  const formatted = new Intl.NumberFormat(intlLocale(locale), {
    notation: useCompact ? 'compact' : 'standard',
    maximumFractionDigits: useCompact ? 1 : 0
  }).format(converted);
  return `${formatted} ${to}`;
}

export function formatNumber(value: number, locale = 'fr', digits = 0): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    useGrouping: true
  })
    .format(value)
    .replace(/[\u202f\u00a0]/g, ' ');
}

export function formatPercent(value: number, locale = 'fr'): string {
  return `${formatNumber(value, locale, 1)} %`;
}

export function parseLocaleNumber(raw: string): number {
  const normalized = raw.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}
