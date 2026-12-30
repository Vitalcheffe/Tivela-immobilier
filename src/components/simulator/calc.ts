import { FALLBACK_RATES } from '@/lib/constants';
import type { CurrencyCode, RateTable } from '@/lib/types';

export type SimulatorLocale = 'fr' | 'en' | 'ar';
export type MoroccoCurrency = 'MAD' | 'EUR' | 'AED';
export type SimulatorTab = 'notaire' | 'credit' | 'uae' | 'cout';
export type UaeEmirate = 'dubai' | 'abudhabi' | 'rak';

export const GOLDEN_VISA_AED = 2_000_000;
export const DUBAI_TRUSTEE_AED = 4_200;
export const DUBAI_TRUSTEE_UNDER_500K_AED = 2_100;
export const NOTARY_TVA = 0.1;
export const REGISTRATION_RATE = 0.04;
export const CONSERVATION_RATE = 0.015;
export const CONSERVATION_FIXED_MAD = 100;
export const CONSERVATION_MINIMUM_MAD = 500;
export const TIMBRES_DEBOURS_MAD = 1_500;
export const CERTIFICAT_PROPRIETE_MAD = 200;
export const DEBT_RATIO = 0.33;
export const DEFAULT_MORTGAGE_RATE = 4.75;

export interface NotaryBreakdown {
  priceMad: number;
  registration: number;
  conservationAdValorem: number;
  conservationFixed: number;
  conservation: number;
  honorairesHt: number;
  honorairesTva: number;
  honorairesTtc: number;
  certificat: number;
  timbresDebours: number;
  totalFees: number;
  totalAcquisition: number;
  effectiveRate: number;
}

export interface MortgageResult {
  price: number;
  downPayment: number;
  loan: number;
  monthly: number;
  totalPaid: number;
  totalInterest: number;
  minNetIncome: number;
  months: number;
}

export interface UaeFeeResult {
  emirate: UaeEmirate;
  priceAed: number;
  transferFee: number;
  trusteeFee: number;
  totalFees: number;
  totalAcquisition: number;
  goldenVisaEligible: boolean;
  goldenVisaProgress: number;
  goldenVisaGap: number;
}

export interface CashflowResult {
  monthlyRent: number;
  monthlyCharges: number;
  netMonthly: number;
  netAnnual: number;
  grossYield: number;
  netYield: number;
}

const HONORAIRE_TRANCHES: { upTo: number; rate: number }[] = [
  { upTo: 300_000, rate: 0.015 },
  { upTo: 500_000, rate: 0.01 },
  { upTo: 1_000_000, rate: 0.005 },
  { upTo: Number.POSITIVE_INFINITY, rate: 0.0025 }
];

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: RateTable = FALLBACK_RATES
): number {
  if (from === to) return amount;
  const usd = amount / (rates[from] || FALLBACK_RATES[from]);
  return usd * (rates[to] || FALLBACK_RATES[to]);
}

export function notaryHonorairesHt(priceMad: number): number {
  const price = Math.max(0, priceMad);
  if (price <= 0) return 0;
  let remaining = price;
  let previousCap = 0;
  let fee = 0;
  for (const tranche of HONORAIRE_TRANCHES) {
    const span = Math.min(remaining, tranche.upTo - previousCap);
    if (span <= 0) break;
    fee += span * tranche.rate;
    remaining -= span;
    previousCap = tranche.upTo;
    if (remaining <= 0) break;
  }
  return Math.max(fee, 1_500);
}

export function computeNotaryFees(priceMad: number): NotaryBreakdown {
  const price = Math.max(0, priceMad);
  const registration = price * REGISTRATION_RATE;
  const conservationAdValorem = price * CONSERVATION_RATE;
  const conservationFixed = price > 0 ? CONSERVATION_FIXED_MAD : 0;
  const conservation = price > 0 ? Math.max(conservationAdValorem + conservationFixed, CONSERVATION_MINIMUM_MAD) : 0;
  const honorairesHt = notaryHonorairesHt(price);
  const honorairesTva = honorairesHt * NOTARY_TVA;
  const honorairesTtc = honorairesHt + honorairesTva;
  const certificat = price > 0 ? CERTIFICAT_PROPRIETE_MAD : 0;
  const timbresDebours = price > 0 ? TIMBRES_DEBOURS_MAD : 0;
  const totalFees =
    registration + conservation + honorairesTtc + certificat + timbresDebours;
  const totalAcquisition = price + totalFees;
  return {
    priceMad: price,
    registration,
    conservationAdValorem,
    conservationFixed,
    conservation,
    honorairesHt,
    honorairesTva,
    honorairesTtc,
    certificat,
    timbresDebours,
    totalFees,
    totalAcquisition,
    effectiveRate: price > 0 ? totalFees / price : 0
  };
}

export interface BorrowingCapacity {
  monthlyCapacity: number;
  maxLoan: number;
  maxPrice: number;
}

export function computeBorrowingCapacity(
  monthlyNetIncome: number,
  annualRatePct: number,
  years: number,
  downPct: number
): BorrowingCapacity {
  const income = Math.max(0, monthlyNetIncome);
  const monthlyCapacity = income * DEBT_RATIO;
  const months = Math.round(clamp(years, 1, 40) * 12);
  const monthlyRate = Math.max(0, annualRatePct) / 100 / 12;
  const maxLoan =
    monthlyCapacity <= 0
      ? 0
      : monthlyRate > 0
        ? (monthlyCapacity * (1 - Math.pow(1 + monthlyRate, -months))) / monthlyRate
        : monthlyCapacity * months;
  const down = clamp(downPct, 0, 95) / 100;
  const maxPrice = down >= 1 ? maxLoan : maxLoan / (1 - down);
  return { monthlyCapacity, maxLoan, maxPrice };
}

export function computeMortgage(
  price: number,
  downPct: number,
  annualRatePct: number,
  years: number
): MortgageResult {
  const safePrice = Math.max(0, price);
  const downPayment = safePrice * (clamp(downPct, 0, 95) / 100);
  const loan = Math.max(0, safePrice - downPayment);
  const months = Math.round(clamp(years, 1, 40) * 12);
  const monthlyRate = Math.max(0, annualRatePct) / 100 / 12;
  const monthly =
    loan <= 0
      ? 0
      : monthlyRate > 0
        ? (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
        : loan / months;
  const totalPaid = monthly * months;
  const totalInterest = Math.max(0, totalPaid - loan);
  return {
    price: safePrice,
    downPayment,
    loan,
    monthly,
    totalPaid,
    totalInterest,
    minNetIncome: monthly / DEBT_RATIO,
    months
  };
}

export function dubaiTrusteeFee(priceAed: number): number {
  if (priceAed <= 0) return 0;
  return priceAed < 500_000 ? DUBAI_TRUSTEE_UNDER_500K_AED : DUBAI_TRUSTEE_AED;
}

export function computeUaeFees(emirate: UaeEmirate, priceAed: number): UaeFeeResult {
  const price = Math.max(0, priceAed);
  let transferFee = 0;
  let trusteeFee = 0;
  if (emirate === 'dubai') {
    transferFee = price * 0.04;
    trusteeFee = dubaiTrusteeFee(price);
  } else if (emirate === 'abudhabi') {
    transferFee = price * 0.02;
  } else {
    transferFee = price * 0.04;
  }
  const totalFees = transferFee + trusteeFee;
  return {
    emirate,
    priceAed: price,
    transferFee,
    trusteeFee,
    totalFees,
    totalAcquisition: price + totalFees,
    goldenVisaEligible: price >= GOLDEN_VISA_AED,
    goldenVisaProgress: clamp(price / GOLDEN_VISA_AED, 0, 1),
    goldenVisaGap: Math.max(0, GOLDEN_VISA_AED - price)
  };
}

export function computeCashflow(
  priceAed: number,
  monthlyRent: number,
  chargesPct: number
): CashflowResult {
  const price = Math.max(0, priceAed);
  const rent = Math.max(0, monthlyRent);
  const charges = rent * (clamp(chargesPct, 0, 80) / 100);
  const netMonthly = rent - charges;
  const netAnnual = netMonthly * 12;
  const grossAnnual = rent * 12;
  return {
    monthlyRent: rent,
    monthlyCharges: charges,
    netMonthly,
    netAnnual,
    grossYield: price > 0 ? grossAnnual / price : 0,
    netYield: price > 0 ? netAnnual / price : 0
  };
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  locale: SimulatorLocale,
  digits = 0
): string {
  const intl =
    locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const formatted = new Intl.NumberFormat(intl, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(amount);
  return `${formatted} ${currency}`;
}

export function formatPct(value: number, locale: SimulatorLocale, digits = 2): string {
  const intl =
    locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(intl, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value * 100)} %`;
}

export function parseTab(value: string | undefined): SimulatorTab {
  if (value === 'credit' || value === 'uae' || value === 'notaire' || value === 'cout') return value;
  return 'notaire';
}
