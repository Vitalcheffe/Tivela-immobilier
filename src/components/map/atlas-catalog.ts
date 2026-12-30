import { moroccoZones } from '@/data/morocco-zones';
import { uaeZones, type UaeEmirate } from '@/data/uae-zones';
import { FALLBACK_RATES } from '@/lib/constants';
import { listingIntentOf, pricePerSqm } from '@/lib/property';
import type { MarketZone as DbMarketZone, Property, RateTable } from '@/lib/types';
import type { AssetKind, CarteLocale, LiquidityTier, Localized, MapZone, MarketId, PriceUnit } from './zones';
import { convertMad, formatInt } from './zones';

const AED_TO_MAD = FALLBACK_RATES.MAD / FALLBACK_RATES.AED;

const ZONE_ALIASES: Record<string, string> = {
  bouskoura: 'bouskoura-golf',
  anfa: 'anfa-prestige',
  'dar-bouazza': 'dar-bouazza-ocean',
  agadir: 'founty'
};

function aedToMad(amount: number): number {
  return Math.round(amount * AED_TO_MAD);
}

function tails(median: number, p25: number, p75: number): { p10: number; p90: number } {
  return {
    p10: Math.round(median - (median - p25) * 1.65),
    p90: Math.round(median + (p75 - median) * 1.65)
  };
}

function assetsOf(assetClass: string): AssetKind[] {
  if (assetClass === 'villa') return ['villa'];
  if (assetClass === 'apartment') return ['appartement'];
  if (assetClass === 'land') return ['terrain'];
  return ['villa', 'appartement'];
}

function liquidityOf(sampleCount: number, assetClass: string): LiquidityTier {
  if (assetClass === 'villa' && sampleCount < 50) return 'C';
  if (sampleCount >= 80) return 'A';
  return 'B';
}

function netFromGross(market: MarketId, gross: number): number {
  const drag = market === 'MA' ? 1.3 : 0.7;
  return Math.round((gross - drag) * 10) / 10;
}

export function resolveZoneId(id: string | null | undefined): string | null {
  if (!id) return null;
  return ZONE_ALIASES[id] ?? id;
}

export function catalogZones(): MapZone[] {
  const morocco: MapZone[] = moroccoZones.map((src) => {
    const { p10, p90 } = tails(src.medianPricePerSqm, src.p25PricePerSqm, src.p75PricePerSqm);
    return {
      id: src.slug,
      market: 'MA',
      city: src.city,
      name: src.name,
      cityName: src.cityLabel,
      medianMadSqm: src.medianPricePerSqm,
      p10MadSqm: p10,
      p25MadSqm: src.p25PricePerSqm,
      p75MadSqm: src.p75PricePerSqm,
      p90MadSqm: p90,
      yoy: src.yoyDeltaPct,
      grossYield: src.grossYieldPct,
      netYield: netFromGross('MA', src.grossYieldPct),
      liquidity: liquidityOf(src.sampleCount, src.assetClass),
      assets: assetsOf(src.assetClass),
      blurb: src.description,
      feeRate: 0.066,
      lat: src.lat,
      lng: src.lng,
      sampleCount: src.sampleCount,
      confidence: src.confidence,
      nearbySlugs: src.nearbySlugs
    };
  });

  const uae: MapZone[] = uaeZones.map((src) => {
    const medianMadSqm = aedToMad(src.medianPricePerSqm);
    const p25MadSqm = aedToMad(src.p25PricePerSqm);
    const p75MadSqm = aedToMad(src.p75PricePerSqm);
    const { p10, p90 } = tails(medianMadSqm, p25MadSqm, p75MadSqm);
    return {
      id: src.slug,
      market: 'AE',
      city: src.city,
      emirate: src.emirate,
      name: src.name,
      cityName: src.cityLabel,
      emirateName: src.emirateLabel,
      medianMadSqm,
      p10MadSqm: p10,
      p25MadSqm,
      p75MadSqm,
      p90MadSqm: p90,
      yoy: src.yoyDeltaPct,
      grossYield: src.grossYieldPct,
      netYield: netFromGross('AE', src.grossYieldPct),
      liquidity: liquidityOf(src.sampleCount, src.assetClass),
      assets: assetsOf(src.assetClass),
      blurb: src.description,
      feeRate: src.transferFeeRate,
      lat: src.lat,
      lng: src.lng,
      sampleCount: src.sampleCount,
      confidence: src.confidence,
      nearbySlugs: src.nearbySlugs
    };
  });

  return [...morocco, ...uae];
}

export function fromDbZones(rows: DbMarketZone[]): MapZone[] {
  const out: MapZone[] = [];
  for (const row of rows) {
    if (!row.is_active) continue;
    if (row.country !== 'MA' && row.country !== 'AE') continue;
    const median = Number(row.median_price_per_sqm);
    if (!Number.isFinite(median) || !Number.isFinite(row.lat) || !Number.isFinite(row.lng)) continue;
    const grossYield = Number(row.gross_yield_pct ?? 0);
    const sampleCount = Number(row.sample_count ?? 0);
    const name = { fr: row.name_fr, en: row.name_en, ar: row.name_ar };
    const cityName = {
      fr: row.city_label_fr ?? row.city,
      en: row.city_label_en ?? row.city,
      ar: row.city_label_ar ?? row.city
    };
    const blurb = {
      fr: row.description_fr ?? '',
      en: row.description_en ?? '',
      ar: row.description_ar ?? ''
    };
    const nearby = Array.isArray(row.nearby_slugs) ? row.nearby_slugs : [];

    if (row.country === 'MA') {
      const p25 = Number(row.p25_price_per_sqm ?? median);
      const p75 = Number(row.p75_price_per_sqm ?? median);
      const { p10, p90 } = tails(median, p25, p75);
      out.push({
        id: row.slug,
        market: 'MA',
        city: row.city,
        name,
        cityName,
        medianMadSqm: median,
        p10MadSqm: p10,
        p25MadSqm: p25,
        p75MadSqm: p75,
        p90MadSqm: p90,
        yoy: Number(row.yoy_delta_pct ?? 0),
        grossYield,
        netYield: netFromGross('MA', grossYield),
        liquidity: liquidityOf(sampleCount, row.asset_class),
        assets: assetsOf(row.asset_class),
        blurb,
        feeRate: 0.066,
        lat: row.lat,
        lng: row.lng,
        sampleCount,
        confidence: row.confidence,
        nearbySlugs: nearby
      });
      continue;
    }

    const emirate = ((row.emirate as UaeEmirate | null) ?? (row.city as UaeEmirate) ?? 'dubai') as MapZone['emirate'];
    const emirateName =
      row.emirate_label_fr && row.emirate_label_en && row.emirate_label_ar
        ? { fr: row.emirate_label_fr, en: row.emirate_label_en, ar: row.emirate_label_ar }
        : undefined;
    const medianMadSqm = aedToMad(median);
    const p25MadSqm = aedToMad(Number(row.p25_price_per_sqm ?? median));
    const p75MadSqm = aedToMad(Number(row.p75_price_per_sqm ?? median));
    const { p10, p90 } = tails(medianMadSqm, p25MadSqm, p75MadSqm);
    out.push({
      id: row.slug,
      market: 'AE',
      city: row.city,
      emirate,
      name,
      cityName,
      emirateName,
      medianMadSqm,
      p10MadSqm: p10,
      p25MadSqm,
      p75MadSqm,
      p90MadSqm: p90,
      yoy: Number(row.yoy_delta_pct ?? 0),
      grossYield,
      netYield: netFromGross('AE', grossYield),
      liquidity: liquidityOf(sampleCount, row.asset_class),
      assets: assetsOf(row.asset_class),
      blurb,
      feeRate: Number(row.transfer_fee_rate ?? (emirate === 'dubai' ? 0.04 : 0.02)),
      lat: row.lat,
      lng: row.lng,
      sampleCount,
      confidence: row.confidence,
      nearbySlugs: nearby
    });
  }
  return out;
}

export function resolveAtlasZones(dbRows: DbMarketZone[]): { zones: MapZone[]; source: 'db' | 'catalog' } {
  const fromDb = fromDbZones(dbRows);
  if (fromDb.length >= 20) return { zones: fromDb, source: 'db' };
  return { zones: catalogZones(), source: 'catalog' };
}

export interface AtlasListing {
  id: string;
  slug: string;
  market: MarketId;
  city: string;
  neighborhood: string;
  title: Localized;
  price: number;
  currency: Property['currency'];
  priceMad: number;
  surface: number;
  beds: number;
  floors: number;
  category: Property['category'];
  intent: ReturnType<typeof listingIntentOf>;
  cover: string;
  lat: number;
  lng: number;
  yieldPct: number;
}

export function toAtlasListing(property: Property, rates: RateTable = FALLBACK_RATES): AtlasListing {
  const market: MarketId = property.currency === 'AED' || ['dubai', 'abu-dhabi', 'sharjah', 'ajman', 'fujairah', 'ras-al-khaimah', 'umm-al-quwain'].includes(property.city)
    ? 'AE'
    : 'MA';
  const priceMad =
    property.currency === 'MAD' ? property.base_price : Math.round(property.base_price * (rates.MAD / rates[property.currency]));
  const surface = Math.max(1, Math.round((property.surface_min + property.surface_max) / 2));
  return {
    id: property.id,
    slug: property.slug,
    market,
    city: property.city,
    neighborhood: property.neighborhood_slug,
    title: { fr: property.title_fr, en: property.title_en, ar: property.title_ar },
    price: property.base_price,
    currency: property.currency,
    priceMad,
    surface,
    beds: property.bedrooms_max ?? property.bedrooms_min ?? 0,
    floors: property.category === 'villa' ? 2 : property.category === 'terrain' ? 0 : 1,
    category: property.category,
    intent: listingIntentOf(property),
    cover: property.gallery.find((item) => item.src)?.src ?? '/media/editorial/villa-pool-white.jpg',
    lat: property.lat,
    lng: property.lng,
    yieldPct: property.estimated_yield
  };
}

export function listingPriceLabel(listing: AtlasListing, locale: CarteLocale, unit: PriceUnit, rates: RateTable): string {
  const converted = convertMad(listing.priceMad, unit, rates);
  if (converted >= 1_000_000) return `${formatInt(converted / 1_000_000, locale, 1)} M`;
  if (converted >= 1000) return `${formatInt(Math.round(converted / 1000), locale)} k`;
  return formatInt(Math.round(converted), locale);
}

export function listingPsmMad(listing: AtlasListing): number {
  return Math.round(listing.priceMad / Math.max(1, listing.surface));
}

export { pricePerSqm };
