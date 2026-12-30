import type { LocalizedText, MarketConfig, MarketHub, MarketLocale } from '@/data/markets-registry';
import type { ZoneMedian } from '@/lib/data';

export interface MemoZone {
  slug: string;
  city: string;
  country: 'MA' | 'AE';
  cityLabel: LocalizedText;
  name: LocalizedText;
  medianPricePerSqm: number;
  p25PricePerSqm: number;
  p75PricePerSqm: number;
  grossYieldPct: number;
  currency: string;
  transferFeeRate?: number;
}

/** Projection des lignes `market_zones` (vue ZoneMedian) vers les zones du mémo. */
export function memoZonesFromDb(rows: ZoneMedian[]): MemoZone[] {
  return rows.map((zone) => ({
    slug: zone.slug,
    city: zone.city,
    country: zone.country,
    cityLabel: zone.cityLabel,
    name: zone.name,
    medianPricePerSqm: zone.medianPricePerSqm,
    p25PricePerSqm: zone.p25PricePerSqm,
    p75PricePerSqm: zone.p75PricePerSqm,
    grossYieldPct: zone.grossYieldPct,
    currency: zone.currency,
    transferFeeRate: zone.transferFeeRate ?? undefined
  }));
}

export function zonesForMarket(market: MarketConfig, all: MemoZone[]): MemoZone[] {
  if (market.zoneCatalog === 'morocco') return all.filter((zone) => zone.country === 'MA');
  if (market.zoneCatalog === 'uae') return all.filter((zone) => zone.country === 'AE');
  return [];
}

export function citiesForMarket(
  market: MarketConfig,
  locale: MarketLocale,
  all: MemoZone[]
): { slug: string; label: string }[] {
  const zones = zonesForMarket(market, all);
  const seen = new Map<string, string>();
  for (const hub of market.hubs) {
    const zoneCity = hub.zoneCity ?? hub.slug;
    if (zones.some((zone) => zone.city === zoneCity) || market.zoneCatalog === null) {
      seen.set(hub.slug, hub.name[locale]);
    }
  }
  for (const zone of zones) {
    const hub = market.hubs.find((item) => (item.zoneCity ?? item.slug) === zone.city && item.slug === zone.city);
    if (!seen.has(zone.city) && !hub) {
      seen.set(zone.city, zone.cityLabel[locale]);
    }
  }
  return Array.from(seen.entries()).map(([slug, label]) => ({ slug, label }));
}

export function zonesForCity(market: MarketConfig, citySlug: string, all: MemoZone[]): MemoZone[] {
  const hub = market.hubs.find((item) => item.slug === citySlug);
  const zoneCity = hub?.zoneCity ?? citySlug;
  const zones = zonesForMarket(market, all).filter((zone) => zone.city === zoneCity);
  if (citySlug === 'bouskoura') {
    const bouskoura = zones.filter((zone) => zone.slug.includes('bouskoura') || zone.slug.includes('dar-bouazza'));
    return bouskoura.length > 0 ? bouskoura : zones;
  }
  return zones;
}

export function hubForZoneCity(market: MarketConfig, citySlug: string): MarketHub | undefined {
  return (
    market.hubs.find((hub) => hub.slug === citySlug) ??
    market.hubs.find((hub) => (hub.zoneCity ?? hub.slug) === citySlug)
  );
}

export function defaultSelection(market: MarketConfig, all: MemoZone[]): { city: string; zone: MemoZone | undefined } {
  const cities = citiesForMarket(market, 'fr', all);
  const city = cities[0]?.slug ?? market.hubs[0]?.slug ?? '';
  const zone = zonesForCity(market, city, all)[0];
  return { city, zone };
}
