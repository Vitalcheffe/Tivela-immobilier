import { moroccoZones } from '@/data/morocco-zones';
import { uaeZones } from '@/data/uae-zones';
import type { LocalizedText, MarketConfig, MarketHub, MarketLocale } from '@/data/markets-registry';

export interface MemoZone {
  slug: string;
  city: string;
  cityLabel: LocalizedText;
  name: LocalizedText;
  medianPricePerSqm: number;
  p25PricePerSqm: number;
  p75PricePerSqm: number;
  grossYieldPct: number;
  currency: string;
  transferFeeRate?: number;
}

export function zonesForMarket(market: MarketConfig): MemoZone[] {
  if (market.zoneCatalog === 'morocco') {
    return moroccoZones.map((zone) => ({
      slug: zone.slug,
      city: zone.city,
      cityLabel: zone.cityLabel,
      name: zone.name,
      medianPricePerSqm: zone.medianPricePerSqm,
      p25PricePerSqm: zone.p25PricePerSqm,
      p75PricePerSqm: zone.p75PricePerSqm,
      grossYieldPct: zone.grossYieldPct,
      currency: zone.currency
    }));
  }
  if (market.zoneCatalog === 'uae') {
    return uaeZones.map((zone) => ({
      slug: zone.slug,
      city: zone.city,
      cityLabel: zone.cityLabel,
      name: zone.name,
      medianPricePerSqm: zone.medianPricePerSqm,
      p25PricePerSqm: zone.p25PricePerSqm,
      p75PricePerSqm: zone.p75PricePerSqm,
      grossYieldPct: zone.grossYieldPct,
      currency: zone.currency,
      transferFeeRate: zone.transferFeeRate
    }));
  }
  return [];
}

export function citiesForMarket(market: MarketConfig, locale: MarketLocale): { slug: string; label: string }[] {
  const zones = zonesForMarket(market);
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

export function zonesForCity(market: MarketConfig, citySlug: string): MemoZone[] {
  const hub = market.hubs.find((item) => item.slug === citySlug);
  const zoneCity = hub?.zoneCity ?? citySlug;
  const zones = zonesForMarket(market).filter((zone) => zone.city === zoneCity);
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

export function defaultSelection(market: MarketConfig): { city: string; zone: MemoZone | undefined } {
  const cities = citiesForMarket(market, 'fr');
  const city = cities[0]?.slug ?? market.hubs[0]?.slug ?? '';
  const zone = zonesForCity(market, city)[0];
  return { city, zone };
}
