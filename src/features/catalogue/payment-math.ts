import { acquisitionQuote, type AcquisitionQuote } from '@/lib/fees/schedule';
import { convert } from '@/lib/currency';
import type { CurrencyCode, PaymentStep, RateTable } from '@/lib/types';
import { FALLBACK_RATES } from '@/lib/constants';

export interface PaymentLine {
  label: string;
  pct: number;
  amount: number;
}

export function paymentLines(
  plan: PaymentStep[],
  price: number,
  locale: 'fr' | 'en' | 'ar'
): PaymentLine[] {
  return plan.map((step) => ({
    label: locale === 'ar' ? step.label_ar : locale === 'en' ? step.label_en : step.label_fr,
    pct: step.pct,
    amount: Math.round((price * step.pct) / 100)
  }));
}

export function paymentPlanTotalPct(plan: PaymentStep[]): number {
  return plan.reduce((sum, step) => sum + (Number(step.pct) || 0), 0);
}

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: RateTable = FALLBACK_RATES
): number {
  return convert(amount, from, to, rates);
}

export function trueCostQuote(country: string, city: string, priceNative: number, currency: CurrencyCode): AcquisitionQuote {
  const place = city.trim().toLowerCase().replace(/\s+/g, '-');
  if (country === 'AE') {
    const aed = currency === 'AED' ? priceNative : convert(priceNative, currency, 'AED');
    return acquisitionQuote('AE', place, aed);
  }
  const mad = currency === 'MAD' ? priceNative : convert(priceNative, currency, 'MAD');
  return acquisitionQuote('MA', place, mad);
}
