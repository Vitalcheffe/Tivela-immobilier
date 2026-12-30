import { FALLBACK_RATES } from './constants';
import { convert } from './currency';
import type { CurrencyCode, RateTable } from './types';
import type { ZoneMedian, ZoneMedianConfidence } from '@/lib/data';
import { toZoneMedian } from '@/lib/data';
import { fileMarketZoneRows } from '@/lib/file-market-zones';

type MarketZone = ZoneMedian;
type ZoneConfidence = ZoneMedianConfidence;

export type EstimatePropertyType = 'apartment' | 'villa' | 'penthouse' | 'terrain';
export type EstimateCondition = 'to_refresh' | 'good' | 'renovated' | 'new';
export type EstimateLocale = 'fr' | 'en' | 'ar';

export interface SmartEstimateInput {
  city: string;
  zone: string;
  propertyType: EstimatePropertyType;
  surfaceSqm: number;
  condition?: EstimateCondition;
  floor?: number;
  amenities?: {
    pool?: boolean;
    terrace?: boolean;
    garden?: boolean;
  };
  askingPrice?: number;
  askingCurrency?: CurrencyCode;
  locale?: EstimateLocale;
  displayCurrency?: CurrencyCode;
  rates?: RateTable;
  /** Médiane de zone injectée (table `market_zones`) — requise pour tout calcul. */
  zoneMedian?: MarketZone;
}

export interface LocalizedFactor {
  fr: string;
  en: string;
  ar: string;
}

export interface ConvertedRange {
  MAD: number;
  AED: number;
  EUR: number;
  USD: number;
}

export interface SmartEstimateResult {
  low: number;
  mid: number;
  high: number;
  currency: CurrencyCode;
  nativeCurrency: CurrencyCode;
  converted: {
    low: ConvertedRange;
    mid: ConvertedRange;
    high: ConvertedRange;
  };
  pricePerSqm: number;
  zoneMedianPerSqm: number;
  deltaVsZonePct: number;
  askingDeltaVsZonePct: number | null;
  confidence: ZoneConfidence;
  opportunityFlag: boolean;
  grossYieldPct: number;
  netYieldPct: number;
  acquisitionCostPct: number;
  holdingCostPct: number;
  factors: LocalizedFactor[];
  zone: {
    city: string;
    slug: string;
    name: MarketZone['name'];
    cityLabel: MarketZone['cityLabel'];
    country: MarketZone['country'];
    sampleCount: number;
    p25PricePerSqm: number;
    p75PricePerSqm: number;
  };
}

const ACQUISITION_MA = 6.6;
const ACQUISITION_AE = 4.5;
const HOLDING_MA = 18;
const HOLDING_AE = 16;

const CONDITION_MULT: Record<EstimateCondition, number> = {
  to_refresh: 0.9,
  good: 1,
  renovated: 1.06,
  new: 1.1
};

function roundMoney(n: number): number {
  return Math.round(n);
}

function pct(n: number): number {
  return Math.round(n * 10) / 10;
}

function convertRange(amount: number, from: CurrencyCode, rates: RateTable): ConvertedRange {
  return {
    MAD: roundMoney(convert(amount, from, 'MAD', rates)),
    AED: roundMoney(convert(amount, from, 'AED', rates)),
    EUR: roundMoney(convert(amount, from, 'EUR', rates)),
    USD: roundMoney(convert(amount, from, 'USD', rates))
  };
}

function typeMultiplier(zone: MarketZone, propertyType: EstimatePropertyType): number {
  if (propertyType === 'terrain') {
    return zone.assetClass === 'land' ? 1 : 0.38;
  }
  if (zone.assetClass === 'land') {
    return propertyType === 'villa' ? 1.85 : 1.55;
  }
  if (propertyType === 'penthouse') return zone.assetClass === 'villa' ? 1.04 : 1.12;
  if (propertyType === 'villa') {
    if (zone.assetClass === 'apartment') return 1.08;
    return 1.03;
  }
  if (zone.assetClass === 'villa') return 0.94;
  return 1;
}

function surfaceMultiplier(surfaceSqm: number, propertyType: EstimatePropertyType): number {
  const typical = propertyType === 'villa' ? 380 : propertyType === 'terrain' ? 700 : propertyType === 'penthouse' ? 180 : 110;
  const ratio = surfaceSqm / typical;
  if (ratio > 1.8) return 0.94;
  if (ratio > 1.35) return 0.97;
  if (ratio < 0.55) return 1.04;
  return 1;
}

function floorMultiplier(propertyType: EstimatePropertyType, floor?: number): number {
  if (propertyType === 'villa' || propertyType === 'terrain' || floor == null) return 1;
  if (propertyType === 'penthouse') return 1.06;
  const extra = Math.max(0, Math.min(floor, 20) - 2);
  return 1 + extra * 0.006;
}

function amenityMultiplier(amenities: SmartEstimateInput['amenities'], propertyType: EstimatePropertyType): number {
  let m = 1;
  if (amenities?.pool) m += propertyType === 'villa' ? 0.045 : 0.02;
  if (amenities?.terrace) m += 0.025;
  if (amenities?.garden) m += propertyType === 'apartment' ? 0.015 : 0.03;
  return m;
}

function spreadFor(confidence: ZoneConfidence): number {
  if (confidence === 'high') return 0.08;
  if (confidence === 'medium') return 0.12;
  return 0.18;
}

function demandMultiplier(zone: MarketZone): number {
  if (zone.grossYieldPct <= 4.2) return 1.03;
  if (zone.grossYieldPct >= 6.0) return 0.98;
  return 1;
}

function buildFactors(
  zone: MarketZone,
  input: SmartEstimateInput,
  pricePerSqm: number
): LocalizedFactor[] {
  const factors: LocalizedFactor[] = [];
  const surface = input.surfaceSqm;
  factors.push({
    fr: `Surface retenue : ${surface} m².`,
    en: `Surface used: ${surface} sqm.`,
    ar: `المساحة المعتمدة: ${surface} م².`
  });

  if (input.propertyType === 'villa') {
    factors.push({
      fr: 'Typologie villa : prime de rareté et de terrain par rapport à l’appartement de zone.',
      en: 'Villa typology: scarcity and land premium versus the zone apartment median.',
      ar: 'نمط الفيلا: علاوة ندرة وأرض مقارنة بوسيط شقق المنطقة.'
    });
  } else if (input.propertyType === 'penthouse') {
    factors.push({
      fr: 'Penthouse : étage élevé, terrasse et vues — prime vs la médiane d’appartement.',
      en: 'Penthouse: high floor, terrace and views — premium versus the apartment median.',
      ar: 'بنتهاوس: طابق مرتفع وشرفة وإطلالات — علاوة مقابل وسيط الشقق.'
    });
  } else if (input.propertyType === 'terrain') {
    factors.push({
      fr: 'Terrain : valorisation au m² de parcelle, distincte du bâti.',
      en: 'Land: valued per plot sqm, distinct from built stock.',
      ar: 'أرض: تقييم للمتر من القطعة، منفصل عن المبني.'
    });
  } else if (input.floor != null) {
    factors.push({
      fr: `Étage ${input.floor} : ajustement d’élévation appliqué à la médiane d’appartement.`,
      en: `Floor ${input.floor}: elevation adjustment applied to the apartment median.`,
      ar: `الطابق ${input.floor}: تعديل الارتفاع مطبّق على وسيط الشقق.`
    });
  }

  const amenities = input.amenities ?? {};
  if (amenities.pool || amenities.terrace || amenities.garden) {
    const bitsFr = [amenities.pool ? 'piscine' : null, amenities.terrace ? 'terrasse' : null, amenities.garden ? 'jardin' : null].filter(Boolean);
    const bitsEn = [amenities.pool ? 'pool' : null, amenities.terrace ? 'terrace' : null, amenities.garden ? 'garden' : null].filter(Boolean);
    const bitsAr = [amenities.pool ? 'مسبح' : null, amenities.terrace ? 'شرفة' : null, amenities.garden ? 'حديقة' : null].filter(Boolean);
    factors.push({
      fr: `Équipements : ${bitsFr.join(', ')}.`,
      en: `Amenities: ${bitsEn.join(', ')}.`,
      ar: `التجهيزات: ${bitsAr.join('، ')}.`
    });
  }

  const condition = input.condition ?? 'good';
  const conditionCopy: Record<EstimateCondition, LocalizedFactor> = {
    to_refresh: {
      fr: 'État à rafraîchir : décote vs un bien livré en bon état.',
      en: 'Needs refresh: discount versus a home in good condition.',
      ar: 'حالة تحتاج تجديداً: خصم مقابل عقار بحالة جيدة.'
    },
    good: {
      fr: 'État bon : pas de décote ni de prime de rénovation.',
      en: 'Good condition: neither a refresh discount nor a renovation premium.',
      ar: 'حالة جيدة: لا خصم تجديد ولا علاوة.'
    },
    renovated: {
      fr: 'Bien rénové : prime vs la médiane de zone.',
      en: 'Renovated: premium versus the zone median.',
      ar: 'مجدَّد: علاوة مقابل وسيط المنطقة.'
    },
    new: {
      fr: 'Neuf ou jamais occupé : prime de livraison.',
      en: 'New or never occupied: handover premium.',
      ar: 'جديد أو غير مشغول: علاوة التسليم.'
    }
  };
  factors.push(conditionCopy[condition]);

  const delta = ((pricePerSqm - zone.medianPricePerSqm) / zone.medianPricePerSqm) * 100;
  factors.push({
    fr: `Demande de quartier : médiane ${Math.round(zone.medianPricePerSqm).toLocaleString('fr-MA')} ${zone.currency}/m², écart ${delta >= 0 ? '+' : ''}${delta.toFixed(1)} %.`,
    en: `Neighbourhood demand: median ${Math.round(zone.medianPricePerSqm).toLocaleString('en-GB')} ${zone.currency}/sqm, gap ${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%.`,
    ar: `طلب الحي: الوسيط ${Math.round(zone.medianPricePerSqm).toLocaleString('ar-MA-u-nu-latn')} ${zone.currency}/م²، الفارق ${delta >= 0 ? '+' : ''}${delta.toFixed(1)}٪.`
  });

  if (zone.confidence === 'low') {
    factors.push({
      fr: `Échantillon faible (n = ${zone.sampleCount} < 20) : fourchette élargie, confiance basse.`,
      en: `Thin sample (n = ${zone.sampleCount} < 20): wider range, low confidence.`,
      ar: `عيّنة ضعيفة (n = ${zone.sampleCount} < 20): نطاق أوسع وثقة منخفضة.`
    });
  }

  return factors;
}

function resolveZoneMedian(input: SmartEstimateInput): ZoneMedian | undefined {
  if (input.zoneMedian) return input.zoneMedian;
  const rows = fileMarketZoneRows();
  const row =
    rows.find((zone) => zone.city === input.city && zone.slug === input.zone) ??
    rows.find((zone) => zone.slug === input.zone);
  return row ? toZoneMedian(row) : undefined;
}

export function computeSmartEstimate(input: SmartEstimateInput): SmartEstimateResult {
  const zone = resolveZoneMedian(input);
  if (!zone) {
    throw new Error(`Unknown zone ${input.city}/${input.zone} — no zone median provided`);
  }
  if (!Number.isFinite(input.surfaceSqm) || input.surfaceSqm < 15 || input.surfaceSqm > 8000) {
    throw new Error('surfaceSqm must be between 15 and 8000');
  }

  const rates = input.rates ?? FALLBACK_RATES;
  const nativeCurrency = zone.currency;
  const displayCurrency = input.displayCurrency ?? nativeCurrency;
  const condition = input.condition ?? 'good';

  const adjustedPerSqm =
    zone.medianPricePerSqm *
    typeMultiplier(zone, input.propertyType) *
    surfaceMultiplier(input.surfaceSqm, input.propertyType) *
    floorMultiplier(input.propertyType, input.floor) *
    amenityMultiplier(input.amenities, input.propertyType) *
    CONDITION_MULT[condition] *
    demandMultiplier(zone);

  const pricePerSqmNative = Math.round(adjustedPerSqm);
  const midNative = pricePerSqmNative * input.surfaceSqm;

  let confidence: ZoneConfidence = zone.confidence;
  if (input.propertyType === 'terrain' && zone.assetClass !== 'land') {
    confidence = confidence === 'high' ? 'medium' : 'low';
  }
  if (zone.assetClass === 'land' && input.propertyType === 'apartment') {
    confidence = 'low';
  }

  const spread = spreadFor(confidence);
  const lowNative = midNative * (1 - spread);
  const highNative = midNative * (1 + spread);

  const deltaVsZonePct = pct(((pricePerSqmNative - zone.medianPricePerSqm) / zone.medianPricePerSqm) * 100);
  let askingDeltaVsZonePct: number | null = null;
  if (input.askingPrice && input.askingPrice > 0) {
    const askingNative = convert(input.askingPrice, input.askingCurrency ?? nativeCurrency, nativeCurrency, rates);
    askingDeltaVsZonePct = pct(((askingNative / input.surfaceSqm - zone.medianPricePerSqm) / zone.medianPricePerSqm) * 100);
  }
  const opportunityFlag = askingDeltaVsZonePct != null && askingDeltaVsZonePct <= -12;

  const acquisitionCostPct = zone.country === 'MA' ? ACQUISITION_MA : ACQUISITION_AE;
  const holdingCostPct = zone.country === 'MA' ? HOLDING_MA : HOLDING_AE;
  const grossYieldPct = pct(
    zone.grossYieldPct *
      (input.propertyType === 'terrain' && zone.assetClass !== 'land' ? 0.15 : 1) *
      (input.propertyType === 'villa' && zone.country === 'AE' ? 0.92 : 1)
  );
  const netYieldPct = pct((grossYieldPct * (1 - holdingCostPct / 100)) / (1 + acquisitionCostPct / 100));

  const toDisplay = (native: number) => roundMoney(convert(native, nativeCurrency, displayCurrency, rates));

  return {
    low: toDisplay(lowNative),
    mid: toDisplay(midNative),
    high: toDisplay(highNative),
    currency: displayCurrency,
    nativeCurrency,
    converted: {
      low: convertRange(lowNative, nativeCurrency, rates),
      mid: convertRange(midNative, nativeCurrency, rates),
      high: convertRange(highNative, nativeCurrency, rates)
    },
    pricePerSqm: Math.round(convert(pricePerSqmNative, nativeCurrency, displayCurrency, rates)),
    zoneMedianPerSqm: Math.round(convert(zone.medianPricePerSqm, nativeCurrency, displayCurrency, rates)),
    deltaVsZonePct,
    askingDeltaVsZonePct,
    confidence,
    opportunityFlag,
    grossYieldPct,
    netYieldPct,
    acquisitionCostPct,
    holdingCostPct,
    factors: buildFactors(zone, input, pricePerSqmNative),
    zone: {
      city: zone.city,
      slug: zone.slug,
      name: zone.name,
      cityLabel: zone.cityLabel,
      country: zone.country,
      sampleCount: zone.sampleCount,
      p25PricePerSqm: zone.p25PricePerSqm,
      p75PricePerSqm: zone.p75PricePerSqm
    }
  };
}

export const ESTIMATE_PROPERTY_TYPES: EstimatePropertyType[] = ['apartment', 'villa', 'penthouse', 'terrain'];
export const ESTIMATE_CONDITIONS: EstimateCondition[] = ['to_refresh', 'good', 'renovated', 'new'];
