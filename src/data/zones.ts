import { dubaiZones, type DubaiZoneAggregate } from './dubai-zones';
import { moroccoZones, type MoroccoZoneAggregate } from './morocco-zones';
import type { LocalizedText, ZoneAssetClass, ZoneConfidence } from './dubai-zones';

export type { DubaiZoneAggregate, MoroccoZoneAggregate, LocalizedText, ZoneAssetClass, ZoneConfidence };

export type MarketZone = MoroccoZoneAggregate | DubaiZoneAggregate;

export const MARKET_ZONES: MarketZone[] = [...moroccoZones, ...dubaiZones];

export const MARKET_ZONE_COUNT = MARKET_ZONES.length;

export const MARKET_CITIES = Array.from(
  MARKET_ZONES.reduce((map, z) => {
    if (!map.has(z.city)) map.set(z.city, z.cityLabel);
    return map;
  }, new Map<string, LocalizedText>())
).map(([slug, label]) => ({ slug, label, country: MARKET_ZONES.find((z) => z.city === slug)!.country }));

export function getMarketZone(city: string, slug: string): MarketZone | undefined {
  return MARKET_ZONES.find((z) => z.city === city && z.slug === slug);
}

export function getMarketZoneBySlug(slug: string): MarketZone | undefined {
  return MARKET_ZONES.find((z) => z.slug === slug);
}

export function getZonesByCity(city: string): MarketZone[] {
  return MARKET_ZONES.filter((z) => z.city === city);
}

export function getNearbyZones(zone: MarketZone): MarketZone[] {
  const nearby = zone.nearbySlugs
    .map((slug) => MARKET_ZONES.find((z) => z.slug === slug && z.city === zone.city) ?? MARKET_ZONES.find((z) => z.slug === slug))
    .filter((z): z is MarketZone => Boolean(z));
  if (nearby.length > 0) return nearby;
  return MARKET_ZONES.filter((z) => z.city === zone.city && z.slug !== zone.slug).slice(0, 4);
}

export function zoneName(zone: MarketZone, locale: 'fr' | 'en' | 'ar'): string {
  return zone.name[locale];
}

export function zoneCityName(zone: MarketZone, locale: 'fr' | 'en' | 'ar'): string {
  return zone.cityLabel[locale];
}

export function zonePath(zone: MarketZone): string {
  return `/marche/${zone.city}/${zone.slug}`;
}

if (MARKET_ZONE_COUNT !== 56) {
  throw new Error(`Expected 56 market zones, got ${MARKET_ZONE_COUNT}`);
}
