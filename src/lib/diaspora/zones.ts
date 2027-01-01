import { convert } from '../currency';
import type { ZoneMedian } from '../data';
import type { CurrencyCode, RateTable } from '../types';
import { FALLBACK_RATES } from '../constants';

export interface DiasporaZoneRow {
  slug: string;
  city: string;
  country: 'MA' | 'AE';
  name: { fr: string; en: string; ar: string };
  cityLabel: { fr: string; en: string; ar: string };
  currency: 'MAD' | 'AED';
  medianPricePerSqm: number;
  grossYieldPct: number;
  sampleCount: number;
  yoyDeltaPct: number;
  source: string | null;
}

export function diasporaZonesFromMedians(zones: ZoneMedian[]): DiasporaZoneRow[] {
  return zones
    .filter((zone) => zone.medianPricePerSqm > 0)
    .map((zone) => ({
      slug: zone.slug,
      city: zone.city,
      country: zone.country,
      name: zone.name,
      cityLabel: zone.cityLabel,
      currency: zone.currency,
      medianPricePerSqm: zone.medianPricePerSqm,
      grossYieldPct: zone.grossYieldPct,
      sampleCount: zone.sampleCount,
      yoyDeltaPct: zone.yoyDeltaPct,
      source: zone.source
    }));
}

export function zonesForCorridor(rows: DiasporaZoneRow[], corridor: 'MA' | 'AE' | 'both'): DiasporaZoneRow[] {
  if (corridor === 'both') return rows;
  return rows.filter((row) => row.country === corridor);
}

export function areaForBudget(
  budget: number,
  budgetCurrency: CurrencyCode,
  zone: DiasporaZoneRow,
  rates: RateTable = FALLBACK_RATES
): number {
  if (budget <= 0 || zone.medianPricePerSqm <= 0) return 0;
  const median = convert(zone.medianPricePerSqm, zone.currency, budgetCurrency, rates);
  if (median <= 0) return 0;
  return budget / median;
}

export function rankZonesForBudget(
  rows: DiasporaZoneRow[],
  budget: number | null,
  currency: CurrencyCode,
  rates: RateTable = FALLBACK_RATES
): Array<DiasporaZoneRow & { areaSqm: number | null }> {
  return rows
    .map((row) => ({
      ...row,
      areaSqm: budget && budget > 0 ? Math.round(areaForBudget(budget, currency, row, rates)) : null
    }))
    .sort((a, b) => {
      if (a.areaSqm != null && b.areaSqm != null) return b.areaSqm - a.areaSqm;
      return b.medianPricePerSqm - a.medianPricePerSqm;
    });
}
