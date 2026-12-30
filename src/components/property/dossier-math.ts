import { convert } from '@/lib/currency';
import { FALLBACK_RATES } from '@/lib/constants';
import { listingIntentOf, pricePerSqm } from '@/lib/property';
import type { CurrencyCode, Property, RateTable } from '@/lib/types';
import { getMoroccoZone, moroccoZones, type MoroccoZoneAggregate } from '@/data/morocco-zones';
import { getUaeZone, UAE_TRANSFER_FEE, type UaeEmirate, type UaeZoneAggregate } from '@/data/uae-zones';

export const GOLDEN_VISA_AED = 2_000_000;
export const MOROCCO_ALL_IN_RATE = 0.066;
export const DUBAI_TRUSTEE_AED = 4_200;
export const DUBAI_TRUSTEE_UNDER_500K_AED = 2_100;
export const UAE_ADMIN_FEE_AED = 2_000;
export const MOROCCO_HOLDING_PCT = 18;
export const UAE_HOLDING_PCT = 16;

const P10_Z = 1.2815515655446004;
const P25_Z = 0.6744897501960817;
const TAIL_RATIO = P10_Z / P25_Z;

export type DossierCurrency = 'MAD' | 'AED' | 'EUR';
export type PropertyLocale = 'fr' | 'en' | 'ar';

export interface ZoneBand {
  slug: string;
  city: string;
  country: 'MA' | 'AE';
  currency: 'MAD' | 'AED';
  name: { fr: string; en: string; ar: string };
  cityLabel: { fr: string; en: string; ar: string };
  medianPricePerSqm: number;
  p25PricePerSqm: number;
  p75PricePerSqm: number;
  p10PricePerSqm: number;
  p90PricePerSqm: number;
  grossYieldPct: number;
  sampleCount: number;
  lat: number;
  lng: number;
  emirate?: UaeEmirate;
  transferFeeRate?: number;
}

export interface ValuationProof {
  listingPricePerSqm: number;
  listingCurrency: CurrencyCode;
  zonePricePerSqm: number;
  median: number;
  p10: number;
  p90: number;
  deltaPct: number;
  corridor: 'below' | 'inside' | 'above';
  zone: ZoneBand;
}

export interface AcquisitionLine {
  key: string;
  amount: number;
  currency: CurrencyCode;
}

export interface AcquisitionBreakdown {
  country: 'MA' | 'AE';
  purchase: number;
  currency: CurrencyCode;
  lines: AcquisitionLine[];
  totalFees: number;
  totalAllIn: number;
  feeRate: number;
  goldenVisaEligible: boolean;
  priceAed: number;
  transferLabel: 'dld' | 'adm' | 'emirate';
}

export interface YieldPreview {
  grossYieldPct: number;
  netYieldPct: number;
  monthlyRent: number;
  monthlyNet: number;
  annualNet: number;
  holdingPct: number;
  currency: CurrencyCode;
}

function percentiles(median: number, p25: number, p75: number): { p10: number; p90: number } {
  const lowSpread = Math.max(0, median - p25);
  const highSpread = Math.max(0, p75 - median);
  return {
    p10: Math.max(1, Math.round(median - lowSpread * TAIL_RATIO)),
    p90: Math.round(median + highSpread * TAIL_RATIO)
  };
}

function fromMorocco(zone: MoroccoZoneAggregate): ZoneBand {
  const { p10, p90 } = percentiles(zone.medianPricePerSqm, zone.p25PricePerSqm, zone.p75PricePerSqm);
  return {
    slug: zone.slug,
    city: zone.city,
    country: 'MA',
    currency: 'MAD',
    name: zone.name,
    cityLabel: zone.cityLabel,
    medianPricePerSqm: zone.medianPricePerSqm,
    p25PricePerSqm: zone.p25PricePerSqm,
    p75PricePerSqm: zone.p75PricePerSqm,
    p10PricePerSqm: p10,
    p90PricePerSqm: p90,
    grossYieldPct: zone.grossYieldPct,
    sampleCount: zone.sampleCount,
    lat: zone.lat,
    lng: zone.lng
  };
}

function fromUae(zone: UaeZoneAggregate): ZoneBand {
  const { p10, p90 } = percentiles(zone.medianPricePerSqm, zone.p25PricePerSqm, zone.p75PricePerSqm);
  return {
    slug: zone.slug,
    city: zone.city,
    country: 'AE',
    currency: 'AED',
    name: zone.name,
    cityLabel: zone.cityLabel,
    medianPricePerSqm: zone.medianPricePerSqm,
    p25PricePerSqm: zone.p25PricePerSqm,
    p75PricePerSqm: zone.p75PricePerSqm,
    p10PricePerSqm: p10,
    p90PricePerSqm: p90,
    grossYieldPct: zone.grossYieldPct,
    sampleCount: zone.sampleCount,
    lat: zone.lat,
    lng: zone.lng,
    emirate: zone.emirate,
    transferFeeRate: zone.transferFeeRate
  };
}

export function countryOfProperty(property: Property): 'MA' | 'AE' {
  return property.currency === 'AED' || ['dubai', 'abu-dhabi', 'ras-al-khaimah', 'sharjah'].includes(property.city)
    ? 'AE'
    : 'MA';
}

export function resolveZoneBand(property: Property): ZoneBand | null {
  const country = countryOfProperty(property);
  if (country === 'MA') {
    const exact = getMoroccoZone(property.city, property.neighborhood_slug);
    if (exact) return fromMorocco(exact);
    const bySlug = moroccoZones.find((z) => z.slug === property.neighborhood_slug);
    if (bySlug) return fromMorocco(bySlug);
    const cityFallback = moroccoZones.find((z) => z.city === property.city);
    return cityFallback ? fromMorocco(cityFallback) : null;
  }
  const uae = getUaeZone(property.neighborhood_slug);
  return uae ? fromUae(uae) : null;
}

export function isDiscreetListing(property: Property): boolean {
  if (property.status === 'exception') return true;
  const tags = [...property.tags_fr, ...property.tags_en, ...property.tags_ar].join(' ').toLowerCase();
  return /off-market|discreet|confidentiel|privé|private beach|plage privée/.test(tags);
}

export function mapFocus(property: Property, zone: ZoneBand | null): {
  lat: number;
  lng: number;
  radiusM: number;
  discreet: boolean;
} {
  const discreet = isDiscreetListing(property);
  if (discreet && zone) {
    return { lat: zone.lat, lng: zone.lng, radiusM: 1100, discreet: true };
  }
  const lat = Number.isFinite(property.lat) ? property.lat : zone?.lat ?? 33.5731;
  const lng = Number.isFinite(property.lng) ? property.lng : zone?.lng ?? -7.5898;
  return { lat, lng, radiusM: discreet ? 900 : 480, discreet };
}

export function valuationProof(property: Property, rates: RateTable = FALLBACK_RATES): ValuationProof | null {
  if (listingIntentOf(property) === 'rent') return null;
  const zone = resolveZoneBand(property);
  if (!zone) return null;
  const areaPrice = pricePerSqm(property);
  const zonePricePerSqm = convert(areaPrice, property.currency, zone.currency, rates);
  const deltaPct = zone.medianPricePerSqm > 0 ? ((zonePricePerSqm - zone.medianPricePerSqm) / zone.medianPricePerSqm) * 100 : 0;
  const corridor = zonePricePerSqm < zone.p10PricePerSqm ? 'below' : zonePricePerSqm > zone.p90PricePerSqm ? 'above' : 'inside';
  return {
    listingPricePerSqm: areaPrice,
    listingCurrency: property.currency,
    zonePricePerSqm,
    median: zone.medianPricePerSqm,
    p10: zone.p10PricePerSqm,
    p90: zone.p90PricePerSqm,
    deltaPct,
    corridor,
    zone
  };
}

function emirateOf(property: Property, zone: ZoneBand | null): UaeEmirate {
  if (zone?.emirate) return zone.emirate;
  if (property.city === 'abu-dhabi') return 'abu-dhabi';
  if (property.city === 'ras-al-khaimah') return 'ras-al-khaimah';
  if (property.city === 'sharjah') return 'sharjah';
  return 'dubai';
}

export function acquisitionBreakdown(
  property: Property,
  rates: RateTable = FALLBACK_RATES
): AcquisitionBreakdown | null {
  if (listingIntentOf(property) === 'rent') return null;
  const country = countryOfProperty(property);
  const zone = resolveZoneBand(property);

  if (country === 'MA') {
    const purchaseMad = convert(property.base_price, property.currency, 'MAD', rates);
    const fees = purchaseMad * MOROCCO_ALL_IN_RATE;
    return {
      country,
      purchase: property.base_price,
      currency: property.currency,
      lines: [
        { key: 'purchase', amount: property.base_price, currency: property.currency },
        { key: 'moroccoFees', amount: convert(fees, 'MAD', property.currency, rates), currency: property.currency }
      ],
      totalFees: convert(fees, 'MAD', property.currency, rates),
      totalAllIn: convert(purchaseMad + fees, 'MAD', property.currency, rates),
      feeRate: MOROCCO_ALL_IN_RATE,
      goldenVisaEligible: false,
      priceAed: convert(property.base_price, property.currency, 'AED', rates),
      transferLabel: 'emirate'
    };
  }

  const emirate = emirateOf(property, zone);
  const priceAed = convert(property.base_price, property.currency, 'AED', rates);
  const transferRate = zone?.transferFeeRate ?? UAE_TRANSFER_FEE[emirate];
  const transfer = priceAed * transferRate;
  const admin = emirate === 'dubai'
    ? (priceAed < 500_000 ? DUBAI_TRUSTEE_UNDER_500K_AED : DUBAI_TRUSTEE_AED)
    : UAE_ADMIN_FEE_AED;
  const totalFeesAed = transfer + admin;
  return {
    country,
    purchase: property.base_price,
    currency: property.currency,
    lines: [
      { key: 'purchase', amount: property.base_price, currency: property.currency },
      { key: emirate === 'dubai' ? 'dld' : emirate === 'abu-dhabi' ? 'adm' : 'emirateFee', amount: convert(transfer, 'AED', property.currency, rates), currency: property.currency },
      { key: 'trustee', amount: convert(admin, 'AED', property.currency, rates), currency: property.currency }
    ],
    totalFees: convert(totalFeesAed, 'AED', property.currency, rates),
    totalAllIn: convert(priceAed + totalFeesAed, 'AED', property.currency, rates),
    feeRate: priceAed > 0 ? totalFeesAed / priceAed : transferRate,
    goldenVisaEligible: priceAed >= GOLDEN_VISA_AED,
    priceAed,
    transferLabel: emirate === 'dubai' ? 'dld' : emirate === 'abu-dhabi' ? 'adm' : 'emirate'
  };
}

export function yieldPreview(property: Property, rates: RateTable = FALLBACK_RATES): YieldPreview {
  const zone = resolveZoneBand(property);
  const country = countryOfProperty(property);
  const holdingPct = country === 'MA' ? MOROCCO_HOLDING_PCT : UAE_HOLDING_PCT;
  const intent = listingIntentOf(property);

  if (intent === 'rent') {
    const monthlyRent = property.base_price;
    const monthlyNet = monthlyRent * (1 - holdingPct / 100);
    return {
      grossYieldPct: property.estimated_yield,
      netYieldPct: property.estimated_yield * (1 - holdingPct / 100),
      monthlyRent,
      monthlyNet,
      annualNet: monthlyNet * 12,
      holdingPct,
      currency: property.currency
    };
  }

  const grossYieldPct = property.estimated_yield || zone?.grossYieldPct || 0;
  const allIn = acquisitionBreakdown(property, rates);
  const capital = allIn?.totalAllIn ?? property.base_price;
  const annualGross = property.base_price * (grossYieldPct / 100);
  const annualNet = annualGross * (1 - holdingPct / 100);
  const netYieldPct = capital > 0 ? (annualNet / capital) * 100 : 0;
  return {
    grossYieldPct,
    netYieldPct,
    monthlyRent: annualGross / 12,
    monthlyNet: annualNet / 12,
    annualNet,
    holdingPct,
    currency: property.currency
  };
}

export function formatDelta(deltaPct: number, locale: PropertyLocale): string {
  const abs = Math.abs(deltaPct);
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA', {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1
  }).format(abs);
  if (Math.abs(deltaPct) < 0.05) return locale === 'ar' ? '0٪' : '0 %';
  const sign = deltaPct > 0 ? '+' : '−';
  return `${sign}${formatted}${locale === 'ar' ? '٪' : ' %'}`;
}
