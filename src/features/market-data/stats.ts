import { listingIntentOf, pricePerSqm } from '@/lib/property';
import type { ListingIntent, Property } from '@/lib/types';
import { listingSampleSufficient } from '@/features/quartiers/indexable';

export type HeatIntent = 'sale' | 'rent' | 'off_plan';
export type HeatType = 'all' | 'apartment' | 'villa' | 'penthouse' | 'terrain' | 'off_plan';

export interface ListingPriceCell {
  city: string;
  zone: string | null;
  intent: HeatIntent;
  propertyType: string;
  currency: string;
  medianPricePerSqm: number;
  sampleCount: number;
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function intentOf(property: Property): HeatIntent {
  const intent = listingIntentOf(property);
  if (intent === 'rent' || intent === 'off_plan') return intent;
  return 'sale';
}

export function matchesType(property: Property, type: HeatType): boolean {
  if (type === 'all') return true;
  if (type === 'off_plan') return property.category === 'off_plan' || property.status === 'off_plan';
  return property.category === type;
}

export function listingCellsFromProperties(
  properties: Property[],
  intent: HeatIntent | 'all' = 'all',
  type: HeatType = 'all'
): ListingPriceCell[] {
  const groups = new Map<string, { city: string; zone: string | null; intent: HeatIntent; propertyType: string; currency: string; values: number[] }>();
  for (const property of properties) {
    if (property.is_demo) continue;
    const rowIntent = intentOf(property);
    if (intent !== 'all' && rowIntent !== intent) continue;
    if (!matchesType(property, type)) continue;
    const ppsqm = pricePerSqm(property);
    if (!Number.isFinite(ppsqm) || ppsqm <= 0) continue;
    const zone = property.neighborhood_slug || null;
    const key = `${property.city}|${zone ?? ''}|${rowIntent}|${property.category}|${property.currency}`;
    const current = groups.get(key) ?? {
      city: property.city,
      zone,
      intent: rowIntent,
      propertyType: property.category,
      currency: property.currency,
      values: []
    };
    current.values.push(ppsqm);
    groups.set(key, current);
  }
  return Array.from(groups.values()).map((group) => ({
    city: group.city,
    zone: group.zone,
    intent: group.intent,
    propertyType: group.propertyType,
    currency: group.currency,
    medianPricePerSqm: Math.round(median(group.values) ?? 0),
    sampleCount: group.values.length
  }));
}

export function zoneListingMedian(
  cells: ListingPriceCell[],
  city: string,
  zone: string
): ListingPriceCell | null {
  const hits = cells.filter((cell) => cell.city === city && cell.zone === zone);
  if (!hits.length) return null;
  const sampleCount = hits.reduce((sum, cell) => sum + cell.sampleCount, 0);
  if (!listingSampleSufficient(sampleCount)) return null;
  const weighted = hits.reduce((sum, cell) => sum + cell.medianPricePerSqm * cell.sampleCount, 0);
  return {
    city,
    zone,
    intent: hits[0].intent,
    propertyType: hits.length === 1 ? hits[0].propertyType : 'all',
    currency: hits[0].currency,
    medianPricePerSqm: Math.round(weighted / sampleCount),
    sampleCount
  };
}

export function currentPeriod(date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function previousPeriod(period: string): string {
  const [year, month] = period.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 2, 1));
  return currentPeriod(date);
}

export type { ListingIntent };
