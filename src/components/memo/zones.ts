import type { LocalizedText, MarketConfig, MarketHub, MarketLocale } from '@/data/markets-registry';
import type { MarketZone } from '@/lib/types';
import { headlineAcquisitionRate } from '@/lib/fees/schedule';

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
  sampleCount: number;
  source: string | null;
  country: string;
}

export function memoZonesFromMarket(rows: MarketZone[]): MemoZone[] {
  return rows
    .filter((row) => row.is_active && row.median_price_per_sqm > 0)
    .map((row) => ({
      slug: row.slug,
      city: row.city,
      cityLabel: {
        fr: row.city_label_fr ?? row.city,
        en: row.city_label_en ?? row.city,
        ar: row.city_label_ar ?? row.city
      },
      name: { fr: row.name_fr, en: row.name_en, ar: row.name_ar },
      medianPricePerSqm: row.median_price_per_sqm,
      p25PricePerSqm: row.p25_price_per_sqm ?? row.median_price_per_sqm,
      p75PricePerSqm: row.p75_price_per_sqm ?? row.median_price_per_sqm,
      grossYieldPct: row.gross_yield_pct ?? 0,
      currency: row.currency,
      transferFeeRate: row.transfer_fee_rate ?? headlineAcquisitionRate(row.country, row.city),
      sampleCount: row.sample_count ?? 0,
      source: row.source,
      country: row.country
    }));
}

export function zonesForMarket(market: MarketConfig, rows: MemoZone[]): MemoZone[] {
  const country = market.iso === 'AE' ? 'AE' : 'MA';
  return rows.filter((zone) => zone.country === country);
}

export function citiesForMarket(market: MarketConfig, locale: MarketLocale, rows: MemoZone[]): { slug: string; label: string }[] {
  const zones = zonesForMarket(market, rows);
  const seen = new Map<string, string>();
  for (const hub of market.hubs) {
    const zoneCity = hub.zoneCity ?? hub.slug;
    if (zones.some((zone) => zone.city === zoneCity)) {
      seen.set(hub.slug, hub.name[locale]);
    }
  }
  for (const zone of zones) {
    if (!seen.has(zone.city)) seen.set(zone.city, zone.cityLabel[locale]);
  }
  return Array.from(seen.entries()).map(([slug, label]) => ({ slug, label }));
}

export function zonesForCity(market: MarketConfig, citySlug: string, rows: MemoZone[]): MemoZone[] {
  const hub = market.hubs.find((item) => item.slug === citySlug);
  const zoneCity = hub?.zoneCity ?? citySlug;
  const zones = zonesForMarket(market, rows).filter((zone) => zone.city === zoneCity);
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

export function defaultSelection(market: MarketConfig, rows: MemoZone[]): { city: string; zone: MemoZone | undefined } {
  const cities = citiesForMarket(market, 'fr', rows);
  const city = cities[0]?.slug ?? market.hubs[0]?.slug ?? '';
  const zone = zonesForCity(market, city, rows)[0];
  return { city, zone };
}
