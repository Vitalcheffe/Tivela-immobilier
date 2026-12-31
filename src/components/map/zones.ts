import { FALLBACK_RATES } from '@/lib/constants';
import type { RateTable } from '@/lib/types';

type UaeEmirate = 'dubai' | 'abu-dhabi' | 'ras-al-khaimah' | 'sharjah';

export type CarteLocale = 'fr' | 'en' | 'ar';
export type MarketId = 'MA' | 'AE';
export type AssetKind = 'villa' | 'appartement' | 'terrain';
export type LiquidityTier = 'A' | 'B' | 'C';
export type PriceUnit = 'MAD' | 'AED' | 'EUR';
export type MarketFilter = 'all' | 'MA' | 'AE';
export type SortKey = 'price' | 'yield' | 'yoy';
export type HubId = 'MA' | 'AE' | 'compare';
export type MoroccoCity = 'casablanca' | 'rabat' | 'marrakech' | 'tanger' | 'agadir';
export type { UaeEmirate };

export interface Localized {
  fr: string;
  en: string;
  ar: string;
}

export interface MapZone {
  id: string;
  market: MarketId;
  city: string;
  emirate?: UaeEmirate;
  name: Localized;
  cityName: Localized;
  emirateName?: Localized;
  /** Median transaction price, Moroccan dirhams per square metre. */
  medianMadSqm: number;
  p10MadSqm: number;
  p25MadSqm: number;
  p75MadSqm: number;
  p90MadSqm: number;
  yoy: number;
  grossYield: number;
  netYield: number;
  liquidity: LiquidityTier;
  assets: AssetKind[];
  blurb: Localized;
  feeRate: number;
  /** WGS84 latitude. */
  lat: number;
  /** WGS84 longitude. */
  lng: number;
}

export type MapLayerId = 'plan' | 'satellite';
export type LatLngBoundsTuple = [[number, number], [number, number]];

export const SQFT_PER_SQM = 10.7639;
export const FEE_MA = 0.066;
export const FEE_AE = 0.04;
export const FEE_DUBAI = 0.04;
export const FEE_ABU_DHABI = 0.02;
export const FEE_RAK = 0.02;
export const FEE_SHARJAH = 0.02;
export const BUDGET_MIN = 1_500_000;
export const BUDGET_MAX = 30_000_000;
export const BUDGET_STEP = 100_000;
export const DEFAULT_BUDGET = 5_000_000;
export const DEFAULT_ZONE_A = 'bouskoura';
export const DEFAULT_ZONE_B = 'dubai-hills';

const AED_TO_MAD = FALLBACK_RATES.MAD / FALLBACK_RATES.AED;

function aedToMad(amount: number): number {
  return Math.round(amount * AED_TO_MAD);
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

export const HUB_BOUNDS: Record<MarketId, LatLngBoundsTuple> = {
  MA: [
    [29.85, -10.15],
    [35.95, -5.45]
  ],
  AE: [
    [24.28, 54.2],
    [25.85, 55.95]
  ]
};

export const HUB_MAX_BOUNDS: Record<MarketId, LatLngBoundsTuple> = {
  MA: [
    [27.6, -13.3],
    [36.15, -1.0]
  ],
  AE: [
    [22.55, 51.4],
    [26.55, 56.55]
  ]
};

export const PLACE_BOUNDS: Record<string, LatLngBoundsTuple> = {
  casablanca: [
    [33.42, -7.82],
    [33.64, -7.58]
  ],
  marrakech: [
    [31.58, -8.05],
    [31.7, -7.9]
  ],
  rabat: [
    [33.93, -6.89],
    [34.03, -6.82]
  ],
  tanger: [
    [35.75, -5.82],
    [35.8, -5.75]
  ],
  agadir: [
    [30.38, -9.74],
    [30.56, -9.57]
  ],
  dubai: [
    [25.04, 55.1],
    [25.23, 55.38]
  ],
  'abu-dhabi': [
    [24.46, 54.38],
    [24.57, 54.64]
  ],
  'ras-al-khaimah': [
    [25.65, 55.72],
    [25.7, 55.77]
  ],
  sharjah: [
    [25.29, 55.35],
    [25.39, 55.5]
  ]
};

export const TAGHAZOUT_AGADIR: { lat: number; lng: number } = { lat: 30.545, lng: -9.711 };

export let ZONES: MapZone[] = [];

export let ZONE_BY_ID: Record<string, MapZone> = {};

export function hydrateMapZones(rows: MapZone[]) {
  ZONES = rows;
  ZONE_BY_ID = Object.fromEntries(rows.map((z) => [z.id, z]));
}

export function mapZoneFromMarket(row: {
  slug: string;
  city: string;
  country: string;
  emirate?: string | null;
  name_fr: string;
  name_en: string;
  name_ar: string;
  city_label_fr: string | null;
  city_label_en: string | null;
  city_label_ar: string | null;
  currency: string;
  asset_class: string;
  median_price_per_sqm: number;
  p25_price_per_sqm: number | null;
  p75_price_per_sqm: number | null;
  gross_yield_pct: number | null;
  yoy_delta_pct: number | null;
  sample_count: number | null;
  transfer_fee_rate: number | null;
  lat: number;
  lng: number;
  description_fr: string | null;
  description_en: string | null;
  description_ar: string | null;
}, rates: RateTable = FALLBACK_RATES): MapZone {
  const market: MarketId = row.country === 'AE' ? 'AE' : 'MA';
  const medianMadSqm = market === 'AE' ? Math.round(row.median_price_per_sqm * (rates.MAD / rates.AED)) : row.median_price_per_sqm;
  const p25 = row.p25_price_per_sqm ?? row.median_price_per_sqm;
  const p75 = row.p75_price_per_sqm ?? row.median_price_per_sqm;
  const p25Mad = market === 'AE' ? Math.round(p25 * (rates.MAD / rates.AED)) : p25;
  const p75Mad = market === 'AE' ? Math.round(p75 * (rates.MAD / rates.AED)) : p75;
  return {
    id: row.slug,
    market,
    city: row.city,
    emirate: (row.emirate as UaeEmirate | undefined) ?? undefined,
    name: { fr: row.name_fr, en: row.name_en, ar: row.name_ar },
    cityName: { fr: row.city_label_fr ?? row.city, en: row.city_label_en ?? row.city, ar: row.city_label_ar ?? row.city },
    medianMadSqm,
    p10MadSqm: p25Mad,
    p25MadSqm: p25Mad,
    p75MadSqm: p75Mad,
    p90MadSqm: p75Mad,
    yoy: row.yoy_delta_pct ?? 0,
    grossYield: row.gross_yield_pct ?? 0,
    netYield: row.gross_yield_pct ?? 0,
    liquidity: (row.sample_count ?? 0) >= 80 ? 'A' : 'B',
    assets: row.asset_class === 'villa' ? ['villa'] : row.asset_class === 'land' ? ['terrain'] : ['appartement'],
    blurb: { fr: row.description_fr ?? '', en: row.description_en ?? '', ar: row.description_ar ?? '' },
    feeRate: row.transfer_fee_rate ?? (market === 'AE' ? (row.city === 'abu-dhabi' ? FEE_ABU_DHABI : FEE_AE) : FEE_MA),
    lat: row.lat,
    lng: row.lng
  };
}

export const MOROCCO_CITIES: { id: MoroccoCity | 'all'; label: Localized }[] = [
  { id: 'all', label: { fr: 'Tout le Maroc', en: 'All Morocco', ar: 'كل المغرب' } },
  { id: 'casablanca', label: { fr: 'Casablanca & Bouskoura', en: 'Casablanca & Bouskoura', ar: 'الدار البيضاء وبوسكورة' } },
  { id: 'rabat', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' } },
  { id: 'marrakech', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' } },
  { id: 'tanger', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' } },
  { id: 'agadir', label: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' } }
];

export const UAE_EMIRATE_FILTERS: { id: UaeEmirate | 'all'; label: Localized }[] = [
  { id: 'all', label: { fr: 'Tous les Émirats', en: 'All emirates', ar: 'كل الإمارات' } },
  { id: 'dubai', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' } },
  { id: 'abu-dhabi', label: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' } },
  { id: 'ras-al-khaimah', label: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' } },
  { id: 'sharjah', label: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' } }
];

export const COMPARE_PRESETS: { a: string; b: string; label: Localized }[] = [
  { a: 'bouskoura', b: 'dubai-hills', label: { fr: 'Bouskoura ↔ Dubai Hills', en: 'Bouskoura ↔ Dubai Hills', ar: 'بوسكورة ↔ دبي هيلز' } },
  { a: 'bouskoura', b: 'saadiyat-island', label: { fr: 'Bouskoura ↔ Saadiyat', en: 'Bouskoura ↔ Saadiyat', ar: 'بوسكورة ↔ السعديات' } },
  { a: 'anfa', b: 'palm-jumeirah', label: { fr: 'Anfa ↔ Palm Jumeirah', en: 'Anfa ↔ Palm Jumeirah', ar: 'أنفا ↔ نخلة جميرا' } },
  { a: 'palmeraie', b: 'al-marjan-island', label: { fr: 'Palmeraie ↔ Al Marjan', en: 'Palmeraie ↔ Al Marjan', ar: 'النخيل ↔ المرجان' } }
];

export function tLocal(value: Localized, locale: CarteLocale): string {
  return value[locale];
}

export function feeRate(zone: MapZone): number {
  return zone.feeRate;
}

export function madPerUnit(unit: PriceUnit, rates: RateTable = FALLBACK_RATES): number {
  if (unit === 'MAD') return 1;
  return rates.MAD / rates[unit];
}

export function convertMad(amountMad: number, unit: PriceUnit, rates: RateTable = FALLBACK_RATES): number {
  return amountMad / madPerUnit(unit, rates);
}

export function convertToMad(amount: number, unit: PriceUnit, rates: RateTable = FALLBACK_RATES): number {
  return amount * madPerUnit(unit, rates);
}

export function intlLocale(locale: CarteLocale): string {
  if (locale === 'ar') return 'ar-MA-u-nu-latn';
  return locale === 'en' ? 'en-GB' : 'fr-MA';
}

export function formatInt(value: number, locale: CarteLocale, digits = 0): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value);
}

export function formatMoney(amountMad: number, unit: PriceUnit, locale: CarteLocale, rates?: RateTable, compact = false): string {
  const converted = convertMad(amountMad, unit, rates);
  const useCompact = compact || converted >= 1_000_000;
  const formatted = new Intl.NumberFormat(intlLocale(locale), {
    notation: useCompact ? 'compact' : 'standard',
    maximumFractionDigits: useCompact ? 1 : 0
  }).format(converted);
  return `${formatted} ${unit}`;
}

export function formatUnitPrice(madSqm: number, unit: PriceUnit, locale: CarteLocale, rates?: RateTable): string {
  const converted = convertMad(madSqm, unit, rates);
  return `${formatInt(Math.round(converted), locale)} ${unit}/m²`;
}

export function clampBudget(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_BUDGET;
  const stepped = Math.round(value / BUDGET_STEP) * BUDGET_STEP;
  return Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, stepped));
}

export function parseZoneId(value: string | null | undefined, fallback: string): string {
  if (value && ZONE_BY_ID[value]) return value;
  return fallback;
}

export function parseHub(value: string | null | undefined): HubId {
  if (value === 'AE' || value === 'compare' || value === 'MA') return value;
  return 'MA';
}

export interface AcquisitionQuote {
  zone: MapZone;
  budgetMad: number;
  feeRate: number;
  feesMad: number;
  priceMad: number;
  surfaceSqm: number;
  grossAnnualMad: number;
  netAnnualMad: number;
  value5yMad: number;
  rent5yMad: number;
  total5yMad: number;
}

export function quoteAcquisition(zone: MapZone, budgetMad: number): AcquisitionQuote {
  const rate = feeRate(zone);
  const priceMad = budgetMad / (1 + rate);
  const feesMad = budgetMad - priceMad;
  const surfaceSqm = priceMad / zone.medianMadSqm;
  const grossAnnualMad = priceMad * (zone.grossYield / 100);
  const netAnnualMad = priceMad * (zone.netYield / 100);
  const value5yMad = priceMad * Math.pow(1 + zone.yoy / 100, 5);
  const rent5yMad = netAnnualMad * 5;
  return {
    zone,
    budgetMad,
    feeRate: rate,
    feesMad,
    priceMad,
    surfaceSqm,
    grossAnnualMad,
    netAnnualMad,
    value5yMad,
    rent5yMad,
    total5yMad: value5yMad + rent5yMad
  };
}

export function filterZones(
  zones: MapZone[],
  market: MarketFilter,
  asset: AssetKind | 'all',
  city: string = 'all'
): MapZone[] {
  return zones.filter((z) => {
    if (market !== 'all' && z.market !== market) return false;
    if (asset !== 'all' && !z.assets.includes(asset)) return false;
    if (city !== 'all') {
      if (z.market === 'AE') return z.emirate === city;
      return z.city === city;
    }
    return true;
  });
}

export function sortZones(zones: MapZone[], sort: SortKey): MapZone[] {
  const copy = [...zones];
  copy.sort((a, b) => {
    if (sort === 'yield') return b.netYield - a.netYield;
    if (sort === 'yoy') return b.yoy - a.yoy;
    return a.medianMadSqm - b.medianMadSqm;
  });
  return copy;
}

export function priceExtent(zones: MapZone[]): { min: number; max: number } {
  const values = zones.flatMap((z) => [z.p10MadSqm, z.medianMadSqm, z.p90MadSqm]);
  if (!values.length) return { min: 0, max: 1 };
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function boundsForView(market: MarketId, place: string): LatLngBoundsTuple {
  if (place !== 'all' && PLACE_BOUNDS[place]) return PLACE_BOUNDS[place];
  return HUB_BOUNDS[market];
}

export function heatColor(value: number, min: number, max: number): string {
  const t = max === min ? 0.5 : (value - min) / (max - min);
  const r = Math.round(199 - t * 181);
  const g = Math.round(210 - t * 119);
  const b = Math.round(254 - t * 232);
  return `rgb(${r} ${g} ${b})`;
}

export function zonePlace(zone: MapZone, locale: CarteLocale): string {
  const city = tLocal(zone.cityName, locale);
  if (zone.emirateName) {
    const emirate = tLocal(zone.emirateName, locale);
    return city === emirate ? city : `${city} · ${emirate}`;
  }
  return city;
}
