import { MARKET_ZONES, getMarketZoneBySlug, type MarketZone } from '@/data/zones';
import { getUaeZone, uaeZones } from '@/data/uae-zones';

export interface ZoneRef {
  slug: string;
  city: string;
  country: 'MA' | 'AE';
  name: { fr: string; en: string; ar: string };
  medianPricePerSqm: number;
  currency: 'MAD' | 'AED';
  sampleCount: number;
  grossYieldPct: number;
  p25PricePerSqm: number;
  p75PricePerSqm: number;
}

function fromMarket(zone: MarketZone): ZoneRef {
  return {
    slug: zone.slug,
    city: zone.city,
    country: zone.country,
    name: zone.name,
    medianPricePerSqm: zone.medianPricePerSqm,
    currency: zone.currency,
    sampleCount: zone.sampleCount,
    grossYieldPct: zone.grossYieldPct,
    p25PricePerSqm: zone.p25PricePerSqm,
    p75PricePerSqm: zone.p75PricePerSqm
  };
}

export function lookupZone(slug: string): ZoneRef | null {
  const market = getMarketZoneBySlug(slug);
  if (market) return fromMarket(market);
  const uae = getUaeZone(slug);
  if (!uae) return null;
  return {
    slug: uae.slug,
    city: uae.city,
    country: 'AE',
    name: uae.name,
    medianPricePerSqm: uae.medianPricePerSqm,
    currency: 'AED',
    sampleCount: uae.sampleCount,
    grossYieldPct: uae.grossYieldPct,
    p25PricePerSqm: uae.p25PricePerSqm,
    p75PricePerSqm: uae.p75PricePerSqm
  };
}

export function allZoneRefs(): ZoneRef[] {
  const seen = new Set<string>();
  const rows: ZoneRef[] = [];
  for (const zone of MARKET_ZONES) {
    seen.add(zone.slug);
    rows.push(fromMarket(zone));
  }
  for (const zone of uaeZones) {
    if (seen.has(zone.slug)) continue;
    rows.push({
      slug: zone.slug,
      city: zone.city,
      country: 'AE',
      name: zone.name,
      medianPricePerSqm: zone.medianPricePerSqm,
      currency: 'AED',
      sampleCount: zone.sampleCount,
      grossYieldPct: zone.grossYieldPct,
      p25PricePerSqm: zone.p25PricePerSqm,
      p75PricePerSqm: zone.p75PricePerSqm
    });
  }
  return rows;
}
