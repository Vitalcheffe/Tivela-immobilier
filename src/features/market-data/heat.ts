import type { ZoneMedian } from '@/lib/data';
import type { PublicIntelRow } from '@/lib/market-intel/public';
import { intelSampleSufficient, listingSampleSufficient } from '@/features/quartiers/indexable';
import { zoneListingMedian, type HeatIntent, type HeatType, type ListingPriceCell } from './stats';

export interface HeatCell {
  slug: string;
  city: string;
  value: number | null;
  currency: string;
  source: 'listings' | 'intel' | 'zone' | 'insufficient';
  sampleCount: number;
  label: string;
}

export interface PriceSnapshotRow {
  period: string;
  city: string;
  zone: string | null;
  intent: string;
  property_type: string;
  currency: string;
  price_per_sqm_median: number | null;
  sample_count: number;
  source: string;
}

export function heatValueForZone(input: {
  zone: ZoneMedian;
  intent: HeatIntent;
  type: HeatType;
  listings: ListingPriceCell[];
  intel: PublicIntelRow[];
  snapshots: PriceSnapshotRow[];
  period: string | null;
}): HeatCell {
  const { zone, intent, type, listings, intel, snapshots, period } = input;

  if (period) {
    const snap = snapshots.find(
      (row) =>
        row.period === period &&
        row.city === zone.city &&
        (row.zone === zone.slug || row.zone == null) &&
        (row.intent === intent || row.intent === 'all') &&
        (type === 'all' || row.property_type === type || row.property_type === 'all')
    );
    if (snap?.price_per_sqm_median && listingSampleSufficient(snap.sample_count, 1)) {
      return {
        slug: zone.slug,
        city: zone.city,
        value: Math.round(snap.price_per_sqm_median),
        currency: snap.currency,
        source: snap.source === 'listings' ? 'listings' : snap.source === 'intel' ? 'intel' : 'zone',
        sampleCount: snap.sample_count,
        label: snap.source
      };
    }
  }

  const listing = zoneListingMedian(
    listings.filter((cell) => (type === 'all' ? true : cell.propertyType === type || (type === 'off_plan' && cell.intent === 'off_plan'))),
    zone.city,
    zone.slug
  );
  if (listing && listing.intent === intent) {
    return {
      slug: zone.slug,
      city: zone.city,
      value: listing.medianPricePerSqm,
      currency: listing.currency,
      source: 'listings',
      sampleCount: listing.sampleCount,
      label: 'listings'
    };
  }

  const intelHit = intel.find(
    (row) =>
      row.city === zone.city &&
      (row.zone === zone.slug || row.zone == null) &&
      (type === 'all' || row.property_type === type) &&
      intelSampleSufficient(row.sample_count)
  );
  if (intelHit?.price_per_sqm_median && intent !== 'rent') {
    return {
      slug: zone.slug,
      city: zone.city,
      value: Math.round(intelHit.price_per_sqm_median),
      currency: intelHit.currency,
      source: 'intel',
      sampleCount: intelHit.sample_count ?? 0,
      label: 'intel'
    };
  }

  if (intent === 'sale' || intent === 'off_plan') {
    if (type !== 'all') {
      const typeMatch =
        (type === 'apartment' && (zone.assetClass === 'apartment' || zone.assetClass === 'mixed')) ||
        (type === 'villa' && (zone.assetClass === 'villa' || zone.assetClass === 'mixed')) ||
        (type === 'terrain' && zone.assetClass === 'land') ||
        (type === 'penthouse' && zone.assetClass !== 'land') ||
        (type === 'off_plan' && intent === 'off_plan');
      if (!typeMatch && intent === 'sale') {
        return insufficient(zone);
      }
    }
    return {
      slug: zone.slug,
      city: zone.city,
      value: zone.medianPricePerSqm,
      currency: zone.currency,
      source: 'zone',
      sampleCount: zone.sampleCount,
      label: 'zone'
    };
  }

  return insufficient(zone);
}

function insufficient(zone: ZoneMedian): HeatCell {
  return {
    slug: zone.slug,
    city: zone.city,
    value: null,
    currency: zone.currency,
    source: 'insufficient',
    sampleCount: 0,
    label: 'insufficient'
  };
}

export function availablePeriods(snapshots: PriceSnapshotRow[], intel: PublicIntelRow[]): string[] {
  const set = new Set<string>();
  for (const row of snapshots) if (row.period) set.add(row.period);
  for (const row of intel) if (row.period) set.add(row.period);
  return Array.from(set).sort();
}
