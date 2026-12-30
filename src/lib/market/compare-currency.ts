import { convert } from '@/lib/currency';
import type { CurrencyCode, RateTable } from '@/lib/types';

export type PricedZone = {
  medianPricePerSqm: number;
  currency: 'MAD' | 'AED';
};

/** Price per m² in the currency the visitor selected. Never compare raw MAD with raw AED. */
export function medianInCurrency(zone: PricedZone, display: CurrencyCode, rates: RateTable): number {
  return convert(zone.medianPricePerSqm, zone.currency, display, rates);
}

export function areaForBudget(budget: number, budgetCurrency: CurrencyCode, zone: PricedZone, rates: RateTable): number {
  const median = medianInCurrency(zone, budgetCurrency, rates);
  if (median <= 0 || budget <= 0) return 0;
  return budget / median;
}

export function compareMedians(a: PricedZone, b: PricedZone, display: CurrencyCode, rates: RateTable): number {
  return medianInCurrency(a, display, rates) - medianInCurrency(b, display, rates);
}
