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
  updatedAt?: string | null;
  observationStart?: string | null;
  observationEnd?: string | null;
  p25PricePerSqm?: number;
  p75PricePerSqm?: number;
  bandMethod?: string | null;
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
      source: zone.source,
      updatedAt: zone.updatedAt ?? null,
      observationStart: zone.observationStart ?? null,
      observationEnd: zone.observationEnd ?? null,
      p25PricePerSqm: zone.p25PricePerSqm,
      p75PricePerSqm: zone.p75PricePerSqm,
      bandMethod: zone.bandMethod ?? null
    }));
}

export function zoneProvenanceInput(zone: DiasporaZoneRow) {
  return {
    source: zone.source,
    updated_at: zone.updatedAt,
    observation_start: zone.observationStart,
    observation_end: zone.observationEnd,
    median_price_per_sqm: zone.medianPricePerSqm,
    p25_price_per_sqm: zone.p25PricePerSqm,
    p75_price_per_sqm: zone.p75PricePerSqm,
    country: zone.country,
    sample_count: zone.sampleCount,
    band_method: zone.bandMethod
  };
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
