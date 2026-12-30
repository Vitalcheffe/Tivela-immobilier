/**
 * Projection of the curated 62-zone file catalog into the `market_zones` row shape.
 * Used only when the live table is unreachable or empty, so public URLs stay stable.
 * These are sourced market aggregates, never listings.
 */

import { MARKET_ZONES, type MarketZone as FileMarketZone } from '@/data/zones';
import type { MarketZone } from '@/lib/types';

function emirateOf(zone: FileMarketZone): { emirate: string | null; label: FileMarketZone['cityLabel'] | null; fee: number | null } {
  if (!('emirate' in zone) || !zone.emirate) {
    return { emirate: null, label: null, fee: 'transferFeeRate' in zone ? zone.transferFeeRate ?? null : null };
  }
  return {
    emirate: zone.emirate,
    label: zone.emirateLabel,
    fee: zone.transferFeeRate ?? null
  };
}

export function fileZoneToRow(zone: FileMarketZone, index: number): MarketZone {
  const extra = emirateOf(zone);
  return {
    id: `file-${String(index + 1).padStart(2, '0')}`,
    slug: zone.slug,
    city: zone.city,
    city_label_fr: zone.cityLabel.fr,
    city_label_en: zone.cityLabel.en,
    city_label_ar: zone.cityLabel.ar,
    country: zone.country,
    emirate: extra.emirate,
    emirate_label_fr: extra.label?.fr ?? null,
    emirate_label_en: extra.label?.en ?? null,
    emirate_label_ar: extra.label?.ar ?? null,
    name_fr: zone.name.fr,
    name_en: zone.name.en,
    name_ar: zone.name.ar,
    currency: zone.currency,
    asset_class: zone.assetClass,
    median_price_per_sqm: zone.medianPricePerSqm,
    p25_price_per_sqm: zone.p25PricePerSqm,
    p75_price_per_sqm: zone.p75PricePerSqm,
    gross_yield_pct: zone.grossYieldPct,
    yoy_delta_pct: zone.yoyDeltaPct,
    sample_count: zone.sampleCount,
    confidence: zone.confidence,
    transfer_fee_rate: extra.fee,
    lat: zone.lat,
    lng: zone.lng,
    nearby_slugs: zone.nearbySlugs,
    description_fr: zone.description.fr,
    description_en: zone.description.en,
    description_ar: zone.description.ar,
    is_active: true,
    source: zone.country === 'AE' ? 'UAE published medians · indicative' : 'IPAI / Tivela aggregates · indicative',
    updated_at: null
  };
}

export function fileMarketZoneRows(): MarketZone[] {
  return MARKET_ZONES.map((zone, index) => fileZoneToRow(zone, index));
}
