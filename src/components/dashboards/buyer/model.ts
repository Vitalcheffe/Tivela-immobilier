import { FALLBACK_RATES, FINANCE_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import type { CurrencyCode, Property, RateTable } from '@/lib/types';

export type BuyerLocale = 'fr' | 'en' | 'ar';
export type BuyerCurrency = 'MAD' | 'AED' | 'EUR';
export type BuyerHub =
  | 'casablanca'
  | 'bouskoura'
  | 'marrakech'
  | 'rabat'
  | 'tanger'
  | 'agadir'
  | 'dubai'
  | 'abu-dhabi'
  | 'ras-al-khaimah'
  | 'sharjah';
export type BuyerTypology = 'villa' | 'apartment' | 'penthouse' | 'riad';
export type BuyerIntent = 'residence' | 'yield' | 'golden-visa';
export type VisitMode = 'in-person' | 'whatsapp-video';
export type MarketSide = 'MA' | 'AE';

export const GOLDEN_VISA_AED = 2_000_000;
export const MOROCCO_NOTARY_RATE = 0.066;
export const DUBAI_DLD_RATE = 0.04;
export const DUBAI_TRUSTEE_AED = 4_200;
export const ABU_DHABI_ADM_RATE = 0.02;
export const RAK_TRANSFER_RATE = 0.02;
export const SHARJAH_TRANSFER_RATE = 0.02;
export const MOROCCO_RENTAL_ABATEMENT = 0.4;
export const MOROCCO_RENTAL_IR_RATE = 0.2;
export const UAE_PERSONAL_RENTAL_TAX = 0;
export const DEFAULT_MORTGAGE_YEARS = 20;

export interface Localized {
  fr: string;
  en: string;
  ar: string;
}

/**
 * Carte de bien côté espace acheteur. Les champs issus de la base
 * (prix, surface, titres) sont remplis depuis `Property` ; les champs
 * locatifs (loyer, charges, occupation) n'existent pas encore en base :
 * ils restent `null` tant que la donnée réelle n'est pas publiée, et
 * l'interface affiche « — ». Aucune valeur n'est inventée.
 */
export interface BuyerListing {
  id: string;
  hub: BuyerHub;
  city: Localized;
  zone: Localized;
  country: MarketSide;
  title: Localized;
  typology: BuyerTypology;
  price: number;
  currency: 'MAD' | 'AED';
  surfaceSqm: number;
  bedrooms: number;
  monthlyRent: number | null;
  annualCharges: number | null;
  occupancy: number | null;
  photo: string | null;
  photoAlt: Localized | null;
}

export interface BuyerCriteria {
  intent: BuyerIntent;
  hubs: BuyerHub[];
  budgetMax: number;
  budgetCurrency: BuyerCurrency;
  minYield: number;
  typology: BuyerTypology | 'all';
}

export interface AcquisitionBreakdown {
  priceNative: number;
  nativeCurrency: 'MAD' | 'AED';
  feesNative: number;
  totalNative: number;
  feeRate: number;
  feeLabel: Localized;
  priceDisplay: number;
  feesDisplay: number;
  totalDisplay: number;
  pricePerSqmDisplay: number;
}

export interface YieldBreakdown {
  grossAnnualRent: number;
  vacancyLoss: number;
  charges: number;
  tax: number;
  netAnnual: number;
  grossYieldOnPrice: number;
  netYieldOnPrice: number;
  netYieldOnTotalCost: number;
}

export interface FinancingSnapshot {
  price: number;
  downPayment: number;
  fees: number;
  cashNeeded: number;
  loan: number;
  monthly: number;
  annualDebt: number;
  netAnnualRent: number | null;
  cashOnCash: number | null;
  rate: number;
  years: number;
}

export interface GoldenVisaStatus {
  eligible: boolean;
  priceAed: number;
  gapAed: number;
  progress: number;
}

export const HUBS: { id: BuyerHub; country: MarketSide; label: Localized }[] = [
  { id: 'casablanca', country: 'MA', label: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' } },
  { id: 'bouskoura', country: 'MA', label: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' } },
  { id: 'marrakech', country: 'MA', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' } },
  { id: 'rabat', country: 'MA', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' } },
  { id: 'tanger', country: 'MA', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' } },
  { id: 'agadir', country: 'MA', label: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' } },
  { id: 'dubai', country: 'AE', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' } },
  { id: 'abu-dhabi', country: 'AE', label: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' } },
  { id: 'ras-al-khaimah', country: 'AE', label: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' } },
  { id: 'sharjah', country: 'AE', label: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' } }
];

/**
 * Mappe une ligne réelle `properties` vers la carte acheteur.
 * Retourne `null` pour tout bien que le moteur ne sait pas représenter
 * honnêtement : location, terrain, off-plan (typologie d'unité inconnue)
 * ou devise hors MAD/AED. Zéro valeur inventée.
 */
export function listingFromProperty(property: Property): BuyerListing | null {
  if (property.listing_intent === 'rent') return null;
  if (property.category === 'terrain' || property.category === 'off_plan') return null;
  if (property.currency !== 'MAD' && property.currency !== 'AED') return null;
  if (!property.slug || property.base_price <= 0) return null;

  const typology: BuyerTypology = property.category === 'penthouse' ? 'penthouse' : 'villa';
  const surface =
    property.surface_min > 0 ? property.surface_min : property.surface_max > 0 ? property.surface_max : 0;
  const photo =
    property.gallery?.find((item) => typeof item.src === 'string' && item.src.length > 0)?.src ?? null;
  const title = { fr: property.title_fr, en: property.title_en, ar: property.title_ar };
  const zone = property.neighborhood_slug || property.city;

  return {
    id: property.slug,
    hub: property.city as BuyerHub,
    city: { fr: property.city, en: property.city, ar: property.city },
    zone: { fr: zone, en: zone, ar: zone },
    country: property.currency === 'MAD' ? 'MA' : 'AE',
    title,
    typology,
    price: property.base_price,
    currency: property.currency,
    surfaceSqm: surface,
    bedrooms: property.bedrooms_min ?? property.bedrooms_max ?? 0,
    monthlyRent: null,
    annualCharges: null,
    occupancy: null,
    photo,
    photoAlt: photo ? title : null
  };
}

export const DEFAULT_CRITERIA: BuyerCriteria = {
  intent: 'yield',
  hubs: [],
  budgetMax: 12_000_000,
  budgetCurrency: 'MAD',
  minYield: 0,
  typology: 'all'
};

export function asBuyerLocale(value: string): BuyerLocale {
  if (value === 'en' || value === 'ar') return value;
  return 'fr';
}

export function loc(text: Localized, locale: string): string {
  const safe = asBuyerLocale(locale);
  return text[safe];
}

export function hubLabel(hub: BuyerHub, locale: string): string {
  const found = HUBS.find((item) => item.id === hub);
  return found ? loc(found.label, locale) : hub;
}

export function convertMoney(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: RateTable = FALLBACK_RATES
): number {
  return convert(amount, from, to, rates);
}

export function formatBuyerMoney(
  amount: number,
  currency: BuyerCurrency,
  locale: string,
  digits = 0
): string {
  const intl = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const formatted = new Intl.NumberFormat(intl, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(amount);
  return `${formatted} ${currency}`;
}

export function formatBuyerPct(value: number, locale: string, digits = 1): string {
  const intl = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(intl, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value * 100)} %`;
}

export function feeRateFor(listing: BuyerListing): { rate: number; extraNative: number; label: Localized } {
  if (listing.country === 'MA') {
    return {
      rate: MOROCCO_NOTARY_RATE,
      extraNative: 0,
      label: { fr: 'Notaire Maroc 6,6 %', en: 'Morocco notary 6.6%', ar: 'موثق المغرب 6.6٪' }
    };
  }
  if (listing.hub === 'dubai') {
    return {
      rate: DUBAI_DLD_RATE,
      extraNative: listing.price < 500_000 ? 2_100 : DUBAI_TRUSTEE_AED,
      label: { fr: 'DLD Dubaï 4 % + trustee', en: 'Dubai DLD 4% + trustee', ar: 'دائرة أراضي دبي 4٪ + أمين' }
    };
  }
  if (listing.hub === 'abu-dhabi') {
    return {
      rate: ABU_DHABI_ADM_RATE,
      extraNative: 0,
      label: { fr: 'ADM Abu Dhabi 2 %', en: 'Abu Dhabi ADM 2%', ar: 'دائرة بلدية أبوظبي 2٪' }
    };
  }
  if (listing.hub === 'ras-al-khaimah') {
    return {
      rate: RAK_TRANSFER_RATE,
      extraNative: 0,
      label: { fr: 'RAK transfert 2 %', en: 'RAK transfer 2%', ar: 'رأس الخيمة نقل 2٪' }
    };
  }
  return {
    rate: SHARJAH_TRANSFER_RATE,
    extraNative: 0,
    label: { fr: 'Charjah transfert 2 %', en: 'Sharjah transfer 2%', ar: 'الشارقة نقل 2٪' }
  };
}

export function acquisitionFor(
  listing: BuyerListing,
  display: BuyerCurrency,
  rates: RateTable = FALLBACK_RATES
): AcquisitionBreakdown {
  const fees = feeRateFor(listing);
  const feesNative = listing.price * fees.rate + fees.extraNative;
  const totalNative = listing.price + feesNative;
  return {
    priceNative: listing.price,
    nativeCurrency: listing.currency,
    feesNative,
    totalNative,
    feeRate: fees.rate,
    feeLabel: fees.label,
    priceDisplay: convertMoney(listing.price, listing.currency, display, rates),
    feesDisplay: convertMoney(feesNative, listing.currency, display, rates),
    totalDisplay: convertMoney(totalNative, listing.currency, display, rates),
    pricePerSqmDisplay:
      listing.surfaceSqm > 0 ? convertMoney(listing.price / listing.surfaceSqm, listing.currency, display, rates) : 0
  };
}

/**
 * Rendement locatif détaillé. Retourne `null` si la donnée locative réelle
 * (loyer, charges, occupation) n'est pas publiée : aucune estimation inventée.
 */
export function yieldFor(listing: BuyerListing): YieldBreakdown | null {
  if (listing.monthlyRent == null || listing.annualCharges == null || listing.occupancy == null) return null;
  const grossAnnualRent = listing.monthlyRent * 12;
  const collected = grossAnnualRent * listing.occupancy;
  const vacancyLoss = grossAnnualRent - collected;
  const charges = listing.annualCharges;
  let tax = 0;
  if (listing.country === 'MA') {
    const taxable = Math.max(0, collected - charges) * (1 - MOROCCO_RENTAL_ABATEMENT);
    tax = taxable * MOROCCO_RENTAL_IR_RATE;
  } else {
    tax = collected * UAE_PERSONAL_RENTAL_TAX;
  }
  const netAnnual = collected - charges - tax;
  const acquisition = listing.price * (1 + feeRateFor(listing).rate) + feeRateFor(listing).extraNative;
  return {
    grossAnnualRent,
    vacancyLoss,
    charges,
    tax,
    netAnnual,
    grossYieldOnPrice: listing.price > 0 ? grossAnnualRent / listing.price : 0,
    netYieldOnPrice: listing.price > 0 ? netAnnual / listing.price : 0,
    netYieldOnTotalCost: acquisition > 0 ? netAnnual / acquisition : 0
  };
}

export function goldenVisaFor(listing: BuyerListing, rates: RateTable = FALLBACK_RATES): GoldenVisaStatus {
  const priceAed = convertMoney(listing.price, listing.currency, 'AED', rates);
  return {
    eligible: listing.country === 'AE' && priceAed >= GOLDEN_VISA_AED,
    priceAed,
    gapAed: Math.max(0, GOLDEN_VISA_AED - priceAed),
    progress: Math.min(1, priceAed / GOLDEN_VISA_AED)
  };
}

export function mortgagePayment(loan: number, annualRate: number, years: number): number {
  const months = Math.max(1, Math.round(years * 12));
  if (loan <= 0) return 0;
  const monthlyRate = annualRate / 12;
  if (monthlyRate <= 0) return loan / months;
  return (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

export function financingFor(
  listing: BuyerListing,
  downPct: number,
  display: BuyerCurrency,
  years = DEFAULT_MORTGAGE_YEARS,
  rates: RateTable = FALLBACK_RATES
): FinancingSnapshot {
  const acquisition = acquisitionFor(listing, display, rates);
  const clampedDown = Math.min(100, Math.max(10, downPct)) / 100;
  const price = acquisition.priceDisplay;
  const fees = acquisition.feesDisplay;
  const downPayment = price * clampedDown;
  const loan = Math.max(0, price - downPayment);
  const rate = FINANCE_RATES[display] ?? FINANCE_RATES.MAD;
  const monthly = mortgagePayment(loan, rate, years);
  const yields = yieldFor(listing);
  const netAnnualRent = yields ? convertMoney(yields.netAnnual, listing.currency, display, rates) : null;
  const cashNeeded = downPayment + fees;
  const cashOnCash =
    netAnnualRent != null && cashNeeded > 0 ? (netAnnualRent - monthly * 12) / cashNeeded : null;
  return {
    price,
    downPayment,
    fees,
    cashNeeded,
    loan,
    monthly,
    annualDebt: monthly * 12,
    netAnnualRent,
    cashOnCash,
    rate,
    years
  };
}

export function listingMatches(
  listing: BuyerListing,
  criteria: BuyerCriteria,
  rates: RateTable = FALLBACK_RATES
): boolean {
  if (criteria.hubs.length > 0 && !criteria.hubs.includes(listing.hub)) return false;
  if (criteria.typology !== 'all' && listing.typology !== criteria.typology) return false;
  const price = convertMoney(listing.price, listing.currency, criteria.budgetCurrency, rates);
  if (price > criteria.budgetMax) return false;
  if (criteria.minYield > 0) {
    const yields = yieldFor(listing);
    if (!yields) return false;
    if (yields.netYieldOnTotalCost * 100 < criteria.minYield) return false;
  }
  if (criteria.intent === 'golden-visa') {
    return goldenVisaFor(listing, rates).eligible;
  }
  return true;
}

export const WORKSPACE_HOME: Record<string, string> = {
  agency_owner: '/workspace/agence',
  agency_agent: '/workspace/agence',
  agency_member: '/workspace/agence',
  agency: '/workspace/agence',
  independent_agent: '/workspace/agent',
  agent: '/workspace/agent',
  homeowner: '/workspace/proprietaire',
  seller: '/workspace/proprietaire',
  proprietaire: '/workspace/proprietaire',
  developer: '/workspace/promoteur',
  promoteur: '/workspace/promoteur',
  buyer: '/workspace/acheteur',
  acheteur: '/workspace/acheteur'
};

export function workspaceHomeForRole(role: string | null | undefined): string | null {
  if (!role) return null;
  return WORKSPACE_HOME[role] ?? null;
}
