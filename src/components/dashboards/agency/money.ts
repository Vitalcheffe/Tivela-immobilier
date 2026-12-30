import { FALLBACK_RATES } from '@/lib/constants';
import { convert, formatNumber } from '@/lib/currency';
import type { CurrencyCode, RateTable } from '@/lib/types';

export type DeskCurrency = 'MAD' | 'AED' | 'EUR';

export const DESK_CURRENCIES: DeskCurrency[] = ['MAD', 'AED', 'EUR'];

export function convertDesk(
  amount: number,
  from: CurrencyCode,
  to: DeskCurrency,
  rates: RateTable = FALLBACK_RATES
): number {
  return convert(amount, from, to, rates);
}

export function formatDesk(
  amount: number,
  from: CurrencyCode,
  to: DeskCurrency,
  locale: string,
  rates: RateTable = FALLBACK_RATES,
  compact = false
): string {
  const converted = convertDesk(amount, from, to, rates);
  const digits = compact && Math.abs(converted) >= 1_000_000 ? 1 : 0;
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA', {
    notation: compact && Math.abs(converted) >= 1_000_000 ? 'compact' : 'standard',
    maximumFractionDigits: digits,
    minimumFractionDigits: 0
  }).format(converted);
  return `${formatted} ${to}`;
}

export function formatPct(value: number, locale: string, digits = 1): string {
  return `${formatNumber(value, locale, digits)} %`;
}

export function nativeCurrency(country: 'MA' | 'AE'): 'MAD' | 'AED' {
  return country === 'AE' ? 'AED' : 'MAD';
}
