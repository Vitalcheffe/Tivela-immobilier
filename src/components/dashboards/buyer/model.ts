import { FALLBACK_RATES, FINANCE_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import type { CurrencyCode, RateTable } from '@/lib/types';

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
  monthlyRent: number;
  annualCharges: number;
  occupancy: number;
  photo: string;
  photoAlt: Localized;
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
  netAnnualRent: number;
  cashOnCash: number;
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

export const BUYER_LISTINGS: BuyerListing[] = [
  {
    id: 'MA-BSK-01',
    hub: 'bouskoura',
    city: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    zone: { fr: 'Bouskoura Golf', en: 'Bouskoura Golf', ar: 'بوسكورة غولف' },
    country: 'MA',
    title: { fr: 'Villa Les Cèdres — 5 chambres', en: 'Les Cèdres villa — 5 bedrooms', ar: 'فيلا الأرز — 5 غرف' },
    typology: 'villa',
    price: 8_900_000,
    currency: 'MAD',
    surfaceSqm: 420,
    bedrooms: 5,
    monthlyRent: 38_000,
    annualCharges: 42_000,
    occupancy: 0.92,
    photo: '/media/editorial/villa-white-pool.jpg',
    photoAlt: { fr: 'Villa blanche avec piscine', en: 'White villa with pool', ar: 'فيلا بيضاء مع مسبح' }
  },
  {
    id: 'MA-ANF-02',
    hub: 'casablanca',
    city: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    zone: { fr: 'Anfa', en: 'Anfa', ar: 'أنفا' },
    country: 'MA',
    title: { fr: 'Penthouse Anfa Céleste', en: 'Anfa Céleste penthouse', ar: 'بنتهاوس أنفا سيليست' },
    typology: 'penthouse',
    price: 12_500_000,
    currency: 'MAD',
    surfaceSqm: 248,
    bedrooms: 4,
    monthlyRent: 52_000,
    annualCharges: 78_000,
    occupancy: 0.9,
    photo: '/media/editorial/penthouse-suite.jpg',
    photoAlt: { fr: 'Suite penthouse lumineuse', en: 'Sunlit penthouse suite', ar: 'جناح بنتهاوس مضيء' }
  },
  {
    id: 'MA-RAK-03',
    hub: 'marrakech',
    city: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    zone: { fr: 'Palmeraie', en: 'Palmeraie', ar: 'النخيل' },
    country: 'MA',
    title: { fr: 'Villa patio Palmeraie', en: 'Palmeraie patio villa', ar: 'فيلا بفناء في النخيل' },
    typology: 'villa',
    price: 14_200_000,
    currency: 'MAD',
    surfaceSqm: 510,
    bedrooms: 5,
    monthlyRent: 72_000,
    annualCharges: 54_000,
    occupancy: 0.78,
    photo: '/media/editorial/morocco-palmeraie.jpg',
    photoAlt: { fr: 'Palmeraie de Marrakech', en: 'Marrakesh Palmeraie', ar: 'نخيل مراكش' }
  },
  {
    id: 'MA-RBT-04',
    hub: 'rabat',
    city: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    zone: { fr: 'Souissi', en: 'Souissi', ar: 'السويسي' },
    country: 'MA',
    title: { fr: 'Villa Souissi jardin', en: 'Souissi garden villa', ar: 'فيلا حديقة السويسي' },
    typology: 'villa',
    price: 9_600_000,
    currency: 'MAD',
    surfaceSqm: 380,
    bedrooms: 4,
    monthlyRent: 34_000,
    annualCharges: 36_000,
    occupancy: 0.93,
    photo: '/media/editorial/villa-classic.jpg',
    photoAlt: { fr: 'Villa classique en pierre', en: 'Classic stone villa', ar: 'فيلا حجرية كلاسيكية' }
  },
  {
    id: 'MA-TNG-05',
    hub: 'tanger',
    city: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
    zone: { fr: 'Malabata', en: 'Malabata', ar: 'مالاباطا' },
    country: 'MA',
    title: { fr: 'Appartement vue détroit', en: 'Strait-view apartment', ar: 'شقة بإطلالة على المضيق' },
    typology: 'apartment',
    price: 4_150_000,
    currency: 'MAD',
    surfaceSqm: 142,
    bedrooms: 3,
    monthlyRent: 18_500,
    annualCharges: 22_000,
    occupancy: 0.88,
    photo: '/media/editorial/interior-pool-view.jpg',
    photoAlt: { fr: 'Intérieur ouvert sur l’eau', en: 'Open interior facing water', ar: 'داخل مفتوح على الماء' }
  },
  {
    id: 'MA-AGA-06',
    hub: 'agadir',
    city: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' },
    zone: { fr: 'Founty', en: 'Founty', ar: 'فونتي' },
    country: 'MA',
    title: { fr: 'Villa Founty front de mer', en: 'Founty seafront villa', ar: 'فيلا فونتي على البحر' },
    typology: 'villa',
    price: 7_400_000,
    currency: 'MAD',
    surfaceSqm: 340,
    bedrooms: 4,
    monthlyRent: 41_000,
    annualCharges: 39_000,
    occupancy: 0.8,
    photo: '/media/editorial/villa-pool-terrace.jpg',
    photoAlt: { fr: 'Terrasse et piscine de villa', en: 'Villa terrace and pool', ar: 'تراس ومسبح الفيلا' }
  },
  {
    id: 'AE-DXB-07',
    hub: 'dubai',
    city: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    zone: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخلة جميرا' },
    country: 'AE',
    title: { fr: 'Villa frond Palm Jumeirah', en: 'Palm Jumeirah frond villa', ar: 'فيلا نخلة جميرا' },
    typology: 'villa',
    price: 18_400_000,
    currency: 'AED',
    surfaceSqm: 620,
    bedrooms: 5,
    monthlyRent: 95_000,
    annualCharges: 186_000,
    occupancy: 0.86,
    photo: '/media/editorial/dubai-palm.jpg',
    photoAlt: { fr: 'Palm Jumeirah vue aérienne', en: 'Aerial view of Palm Jumeirah', ar: 'منظر جوي لنخلة جميرا' }
  },
  {
    id: 'AE-DXB-08',
    hub: 'dubai',
    city: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    zone: { fr: 'Dubai Hills', en: 'Dubai Hills', ar: 'دبي هيلز' },
    country: 'AE',
    title: { fr: '3 ch. terrasse Dubai Hills', en: '3 bed terrace Dubai Hills', ar: 'ثلاث غرف مع تراس دبي هيلز' },
    typology: 'apartment',
    price: 2_450_000,
    currency: 'AED',
    surfaceSqm: 168,
    bedrooms: 3,
    monthlyRent: 14_800,
    annualCharges: 28_400,
    occupancy: 0.91,
    photo: '/media/editorial/dubai-marina.jpg',
    photoAlt: { fr: 'Marina de Dubaï', en: 'Dubai Marina', ar: 'مرسى دبي' }
  },
  {
    id: 'AE-AUH-09',
    hub: 'abu-dhabi',
    city: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    zone: { fr: 'Saadiyat', en: 'Saadiyat', ar: 'السعديات' },
    country: 'AE',
    title: { fr: 'Villa Saadiyat culturelle', en: 'Saadiyat cultural villa', ar: 'فيلا السعديات الثقافية' },
    typology: 'villa',
    price: 9_800_000,
    currency: 'AED',
    surfaceSqm: 480,
    bedrooms: 5,
    monthlyRent: 62_000,
    annualCharges: 94_000,
    occupancy: 0.87,
    photo: '/media/editorial/villa-lumen.jpg',
    photoAlt: { fr: 'Villa contemporaine lumineuse', en: 'Bright contemporary villa', ar: 'فيلا معاصرة مضيئة' }
  },
  {
    id: 'AE-RAK-10',
    hub: 'ras-al-khaimah',
    city: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
    zone: { fr: 'Al Marjan', en: 'Al Marjan', ar: 'المرجان' },
    country: 'AE',
    title: { fr: 'Appartement Al Marjan vue mer', en: 'Al Marjan sea-view apartment', ar: 'شقة المرجان بإطلالة بحر' },
    typology: 'apartment',
    price: 1_680_000,
    currency: 'AED',
    surfaceSqm: 126,
    bedrooms: 2,
    monthlyRent: 9_400,
    annualCharges: 16_800,
    occupancy: 0.84,
    photo: '/media/editorial/interior-living-white.jpg',
    photoAlt: { fr: 'Séjour blanc contemporain', en: 'Contemporary white living room', ar: 'غرفة معيشة بيضاء معاصرة' }
  },
  {
    id: 'AE-SHJ-11',
    hub: 'sharjah',
    city: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' },
    zone: { fr: 'Aljada', en: 'Aljada', ar: 'الجادة' },
    country: 'AE',
    title: { fr: 'Appartement Aljada jardin', en: 'Aljada garden apartment', ar: 'شقة الجادة بحديقة' },
    typology: 'apartment',
    price: 1_120_000,
    currency: 'AED',
    surfaceSqm: 118,
    bedrooms: 2,
    monthlyRent: 6_800,
    annualCharges: 12_400,
    occupancy: 0.9,
    photo: '/media/editorial/interior-open-plan.jpg',
    photoAlt: { fr: 'Plateau ouvert lumineux', en: 'Bright open-plan interior', ar: 'مساحة مفتوحة مضيئة' }
  }
];

export const DEFAULT_CRITERIA: BuyerCriteria = {
  intent: 'yield',
  hubs: ['bouskoura', 'marrakech', 'dubai', 'abu-dhabi'],
  budgetMax: 12_000_000,
  budgetCurrency: 'MAD',
  minYield: 3.5,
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
    pricePerSqmDisplay: convertMoney(listing.price / listing.surfaceSqm, listing.currency, display, rates)
  };
}

export function yieldFor(listing: BuyerListing): YieldBreakdown {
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
  const netAnnualRent = convertMoney(yields.netAnnual, listing.currency, display, rates);
  const cashNeeded = downPayment + fees;
  const cashOnCash = cashNeeded > 0 ? (netAnnualRent - monthly * 12) / cashNeeded : 0;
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
  const net = yieldFor(listing).netYieldOnTotalCost * 100;
  if (net < criteria.minYield) return false;
  if (criteria.intent === 'golden-visa') {
    return goldenVisaFor(listing, rates).eligible;
  }
  return true;
}

export function defaultShortlist(): string[] {
  return ['MA-BSK-01', 'MA-RAK-03', 'AE-DXB-07', 'AE-AUH-09'];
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
