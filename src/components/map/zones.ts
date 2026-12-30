import { FALLBACK_RATES } from '@/lib/constants';
import { moroccoZones } from '@/data/morocco-zones';
import { uaeZones, type UaeEmirate } from '@/data/uae-zones';
import type { RateTable } from '@/lib/types';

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
  p25MadSqm: number;
  p75MadSqm: number;
  yoy: number;
  grossYield: number;
  netYield: number;
  liquidity: LiquidityTier;
  assets: AssetKind[];
  blurb: Localized;
  feeRate: number;
  /** Position on the architectural plate, 0–100. */
  x: number;
  y: number;
}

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

interface PlateMeta {
  id: string;
  x: number;
  y: number;
  source: string;
}

const MOROCCO_PLATE: PlateMeta[] = [
  { id: 'bouskoura', source: 'bouskoura-golf', x: 40.2, y: 46.8 },
  { id: 'anfa', source: 'anfa-prestige', x: 32.4, y: 40.6 },
  { id: 'californie', source: 'californie', x: 36.8, y: 43.4 },
  { id: 'racine', source: 'racine', x: 34.6, y: 37.2 },
  { id: 'gauthier', source: 'gauthier', x: 38.8, y: 38.6 },
  { id: 'dar-bouazza', source: 'dar-bouazza-ocean', x: 28.6, y: 45.8 },
  { id: 'ain-diab', source: 'ain-diab', x: 29.8, y: 37.8 },
  { id: 'souissi', source: 'souissi', x: 50.4, y: 27.2 },
  { id: 'hay-riad', source: 'hay-riad', x: 46.2, y: 31.4 },
  { id: 'agdal', source: 'agdal', x: 43.8, y: 27.8 },
  { id: 'palmeraie', source: 'palmeraie', x: 58.6, y: 54.2 },
  { id: 'gueliz', source: 'gueliz', x: 50.8, y: 57.6 },
  { id: 'hivernage', source: 'hivernage', x: 54.4, y: 60.8 },
  { id: 'amelkis', source: 'amelkis', x: 61.2, y: 58.4 },
  { id: 'malabata', source: 'malabata', x: 52.8, y: 16.4 },
  { id: 'agadir', source: 'founty', x: 30.4, y: 79.2 },
  { id: 'marina-agadir', source: 'marina-agadir', x: 27.6, y: 76.4 }
];

const UAE_PLATE: PlateMeta[] = [
  { id: 'dubai-hills', source: 'dubai-hills', x: 53.6, y: 58.8 },
  { id: 'palm-jumeirah', source: 'palm-jumeirah', x: 43.8, y: 47.4 },
  { id: 'downtown-dubai', source: 'downtown-dubai', x: 58.8, y: 48.6 },
  { id: 'dubai-marina', source: 'dubai-marina', x: 46.4, y: 53.6 },
  { id: 'business-bay', source: 'business-bay', x: 56.4, y: 53.2 },
  { id: 'creek-harbour', source: 'creek-harbour', x: 64.2, y: 46.2 },
  { id: 'emirates-hills', source: 'emirates-hills', x: 49.2, y: 56.4 },
  { id: 'jvc', source: 'jvc', x: 50.6, y: 61.4 },
  { id: 'meydan', source: 'meydan', x: 61.6, y: 54.8 },
  { id: 'saadiyat-island', source: 'saadiyat-island', x: 26.8, y: 55.6 },
  { id: 'yas-island', source: 'yas-island', x: 17.6, y: 67.4 },
  { id: 'al-reem-island', source: 'al-reem-island', x: 22.4, y: 61.2 },
  { id: 'al-marjan-island', source: 'al-marjan-island', x: 74.8, y: 25.6 },
  { id: 'aljada', source: 'aljada', x: 67.4, y: 43.8 },
  { id: 'maryam-island', source: 'maryam-island', x: 60.8, y: 39.4 }
];

const moroccoBySlug = Object.fromEntries(moroccoZones.map((z) => [z.slug, z]));
const uaeBySlug = Object.fromEntries(uaeZones.map((z) => [z.slug, z]));

function moroccoZone(meta: PlateMeta): MapZone {
  const src = moroccoBySlug[meta.source];
  if (!src) throw new Error(`Missing Morocco zone ${meta.source}`);
  return {
    id: meta.id,
    market: 'MA',
    city: src.city,
    name: src.name,
    cityName: src.cityLabel,
    medianMadSqm: src.medianPricePerSqm,
    p25MadSqm: src.p25PricePerSqm,
    p75MadSqm: src.p75PricePerSqm,
    yoy: src.yoyDeltaPct,
    grossYield: src.grossYieldPct,
    netYield: netFromGross('MA', src.grossYieldPct),
    liquidity: liquidityOf(src.sampleCount, src.assetClass),
    assets: assetsOf(src.assetClass),
    blurb: src.description,
    feeRate: FEE_MA,
    x: meta.x,
    y: meta.y
  };
}

function uaeZone(meta: PlateMeta): MapZone {
  const src = uaeBySlug[meta.source];
  if (!src) throw new Error(`Missing UAE zone ${meta.source}`);
  return {
    id: meta.id,
    market: 'AE',
    city: src.city,
    emirate: src.emirate,
    name: src.name,
    cityName: src.cityLabel,
    emirateName: src.emirateLabel,
    medianMadSqm: aedToMad(src.medianPricePerSqm),
    p25MadSqm: aedToMad(src.p25PricePerSqm),
    p75MadSqm: aedToMad(src.p75PricePerSqm),
    yoy: src.yoyDeltaPct,
    grossYield: src.grossYieldPct,
    netYield: netFromGross('AE', src.grossYieldPct),
    liquidity: liquidityOf(src.sampleCount, src.assetClass),
    assets: assetsOf(src.assetClass),
    blurb: src.description,
    feeRate: src.transferFeeRate,
    x: meta.x,
    y: meta.y
  };
}

export const ZONES: MapZone[] = [...MOROCCO_PLATE.map(moroccoZone), ...UAE_PLATE.map(uaeZone)];

export const ZONE_BY_ID: Record<string, MapZone> = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export const MOROCCO_CITIES: { id: MoroccoCity | 'all'; label: Localized }[] = [
  { id: 'all', label: { fr: 'Tout le Maroc', en: 'All Morocco', ar: 'كل المغرب' } },
  { id: 'casablanca', label: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' } },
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
  const values = zones.flatMap((z) => [z.p25MadSqm, z.medianMadSqm, z.p75MadSqm]);
  if (!values.length) return { min: 0, max: 1 };
  return { min: Math.min(...values), max: Math.max(...values) };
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
