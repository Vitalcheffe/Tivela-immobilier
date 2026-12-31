import type { MarketZone } from '@/lib/types';

/** Une page quartier n’est indexable que si l’échantillon publié est assez large. */
export const ZONE_INDEX_MIN_SAMPLE = 20;

export function zoneIndexable(zone: Pick<MarketZone, 'median_price_per_sqm' | 'sample_count' | 'is_active'>): boolean {
  return Boolean(zone.is_active) && zone.median_price_per_sqm > 0 && (zone.sample_count ?? 0) >= ZONE_INDEX_MIN_SAMPLE;
}

export function listingSampleSufficient(sampleCount: number, minimum = 3): boolean {
  return sampleCount >= minimum;
}

export function intelSampleSufficient(sampleCount: number | null | undefined, minimum = 8): boolean {
  return (sampleCount ?? 0) >= minimum;
}
