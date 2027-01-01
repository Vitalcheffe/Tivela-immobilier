import {
  computePersonalRentalTax,
  residencyThreshold,
  resolveTransferFee,
  type MarketConfig
} from '@/data/markets-registry';
import { FALLBACK_RATES } from '@/lib/constants';
import type { CurrencyCode, RateTable } from '@/lib/types';
import type { MemoZone } from './zones';

export type DisplayCurrency = 'MAD' | 'AED' | 'EUR';
export type HoldingHorizon = 5 | 7 | 10;
export type ValuationVerdict = 'below' | 'market' | 'premium';

export const DISPLAY_CURRENCIES: DisplayCurrency[] = ['MAD', 'AED', 'EUR'];
export const HORIZONS: HoldingHorizon[] = [5, 7, 10];
export const BASE_OCCUPANCY = 0.85;
export const OCCUPANCY_STRESS = [0.7, 0.85, 0.95] as const;
export const APPRECIATION_SCENARIOS = [0, 0.03, 0.06] as const;
export const MORTGAGE_YEARS = 20;

export interface MemoInputs {
  market: MarketConfig;
  hubSlug: string;
  zone: MemoZone;
  price: number;
  surface: number;
  downPaymentPct: number;
  horizon: HoldingHorizon;
}

export interface YearRow {
  year: number;
  netIncome: number;
  equity: number;
  exitValue: number;
  remainingLoan: number;
}

export interface SensitivityCell {
  occupancy: number;
  appreciation: number;
  irr: number;
  netYield: number;
}

export interface MemoResult {
  impliedPricePerSqm: number;
  medianPricePerSqm: number;
  deltaPct: number;
  verdict: ValuationVerdict;
  feeRate: number;
  feeMinRate: number;
  feeMaxRate: number;
  feeAmount: number;
  allInCost: number;
  grossYieldPct: number;
  netYieldPct: number;
  goldenVisaEligible: boolean;
  goldenVisaGap: number;
  goldenVisaThreshold: number | null;
  years: YearRow[];
  irrHorizon: number;
  irr10: number;
  sensitivity: SensitivityCell[];
  negotiationLow: number;
  negotiationHigh: number;
  negotiationNote: 'below' | 'inside' | 'above';
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function asCurrencyCode(code: string): CurrencyCode {
  if (code === 'MAD' || code === 'AED' || code === 'EUR' || code === 'USD') return code;
  return 'EUR';
}

export function convertAmount(
  amount: number,
  from: string,
  to: string,
  rates: RateTable = FALLBACK_RATES
): number {
  const src = asCurrencyCode(from);
  const dst = asCurrencyCode(to);
  if (src === dst) return amount;
  const usd = amount / (rates[src] || FALLBACK_RATES[src]);
  return usd * (rates[dst] || FALLBACK_RATES[dst]);
}

export function formatMemoMoney(
  amount: number,
  from: string,
  to: DisplayCurrency,
  locale: string,
  rates: RateTable = FALLBACK_RATES
): string {
  const converted = convertAmount(amount, from, to, rates);
  const intl = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  if (Math.abs(converted) >= 1_000_000) {
    const millions = converted / 1_000_000;
    const digits = new Intl.NumberFormat(intl, {
      maximumFractionDigits: 1,
      minimumFractionDigits: 0
    }).format(millions);
    const compact = locale === 'en' ? `${digits}M` : locale === 'ar' ? `${digits} مليون` : `${digits} M`;
    return `${compact} ${to}`;
  }
  const formatted = new Intl.NumberFormat(intl, {
    notation: 'standard',
    maximumFractionDigits: 0
  }).format(converted);
  return `${formatted} ${to}`;
}

export function formatPct(value: number, locale: string, digits = 1): string {
  const intl = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(intl, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    signDisplay: 'exceptZero'
  }).format(value)} %`;
}

export function formatPlainPct(value: number, locale: string, digits = 1): string {
  const intl = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(intl, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value)} %`;
}

function monthlyPayment(loan: number, annualRate: number, years: number): number {
  if (loan <= 0) return 0;
  const months = years * 12;
  const r = annualRate / 12;
  if (r <= 0) return loan / months;
  return (loan * r) / (1 - Math.pow(1 + r, -months));
}

function remainingBalance(loan: number, annualRate: number, years: number, afterYears: number): number {
  if (loan <= 0) return 0;
  const pmt = monthlyPayment(loan, annualRate, years);
  const r = annualRate / 12;
  const paidMonths = Math.min(years, afterYears) * 12;
  if (r <= 0) return Math.max(0, loan - pmt * paidMonths);
  const factor = Math.pow(1 + r, paidMonths);
  return Math.max(0, loan * factor - pmt * ((factor - 1) / r));
}

export function irr(cashflows: number[]): number {
  if (cashflows.length < 2) return 0;
  let guess = 0.08;
  for (let i = 0; i < 40; i += 1) {
    let npv = 0;
    let d = 0;
    for (let t = 0; t < cashflows.length; t += 1) {
      const denom = Math.pow(1 + guess, t);
      npv += cashflows[t] / denom;
      if (t > 0) d -= (t * cashflows[t]) / Math.pow(1 + guess, t + 1);
    }
    if (Math.abs(d) < 1e-10) break;
    const next = guess - npv / d;
    if (!Number.isFinite(next)) break;
    if (Math.abs(next - guess) < 1e-7) return next;
    guess = next;
  }
  return Number.isFinite(guess) ? guess : 0;
}

function verdictFromDelta(deltaPct: number): ValuationVerdict {
  if (deltaPct <= -5) return 'below';
  if (deltaPct >= 8) return 'premium';
  return 'market';
}

function projectYears(
  inputs: MemoInputs,
  occupancy: number,
  appreciation: number,
  years: number
): { rows: YearRow[]; irrValue: number; netYieldPct: number } {
  const { market, price, downPaymentPct, zone } = inputs;
  const down = clamp(downPaymentPct, 0, 100) / 100;
  const equity0 = price * down;
  const loan = Math.max(0, price - equity0);
  const rate = market.defaultMortgageRate;
  const annualDebt = monthlyPayment(loan, rate, MORTGAGE_YEARS) * 12;
  const fee = resolveTransferFee(market, inputs.hubSlug);
  const allIn = price * (1 + fee.rate);
  const cashOut0 = equity0 + price * fee.rate;

  const rows: YearRow[] = [];
  const flows = [-cashOut0];
  let netYieldPct = 0;

  for (let year = 1; year <= years; year += 1) {
    const grossRent = price * (zone.grossYieldPct / 100) * occupancy;
    const opex = grossRent * market.operatingCostRate;
    const tax = computePersonalRentalTax(market, grossRent);
    const noi = grossRent - opex - tax;
    const netIncome = noi - (year <= MORTGAGE_YEARS ? annualDebt : 0);
    const remainingLoan = remainingBalance(loan, rate, MORTGAGE_YEARS, year);
    const exitValue = price * Math.pow(1 + appreciation, year);
    const equity = exitValue - remainingLoan;
    rows.push({ year, netIncome, equity, exitValue, remainingLoan });
    if (year === 1 && allIn > 0) netYieldPct = (noi / allIn) * 100;
    const terminal = year === years ? exitValue - remainingLoan : 0;
    flows.push(netIncome + terminal);
  }

  return { rows, irrValue: irr(flows) * 100, netYieldPct };
}

export function computeMemo(inputs: MemoInputs): MemoResult {
  const surface = Math.max(1, inputs.surface);
  const price = Math.max(0, inputs.price);
  const implied = price / surface;
  const median = inputs.zone.medianPricePerSqm;
  const deltaPct = median > 0 ? ((implied - median) / median) * 100 : 0;
  const fee = resolveTransferFee(inputs.market, inputs.hubSlug);
  const feeRate = inputs.zone.transferFeeRate ?? fee.rate;
  const feeAmount = price * feeRate;
  const allInCost = price + feeAmount;

  const base = projectYears(
    { ...inputs, price, surface },
    BASE_OCCUPANCY,
    inputs.market.defaultAppreciationRate,
    10
  );
  const horizonProj = projectYears(
    { ...inputs, price, surface },
    BASE_OCCUPANCY,
    inputs.market.defaultAppreciationRate,
    inputs.horizon
  );

  const sensitivity: SensitivityCell[] = [];
  for (const occupancy of OCCUPANCY_STRESS) {
    for (const appreciation of APPRECIATION_SCENARIOS) {
      const run = projectYears({ ...inputs, price, surface }, occupancy, appreciation, 10);
      sensitivity.push({
        occupancy,
        appreciation,
        irr: run.irrValue,
        netYield: run.netYieldPct
      });
    }
  }

  const negotiationLow = inputs.zone.p25PricePerSqm * surface;
  const negotiationHigh = Math.min(price, inputs.zone.p75PricePerSqm * surface);
  const negotiationNote: MemoResult['negotiationNote'] =
    price < negotiationLow ? 'below' : price > inputs.zone.p75PricePerSqm * surface ? 'above' : 'inside';

  const threshold = residencyThreshold(inputs.market);
  const priceInThresholdCcy = threshold
    ? convertAmount(price, inputs.market.currency, threshold.currency)
    : 0;
  const goldenVisaEligible = Boolean(threshold && priceInThresholdCcy >= threshold.amount);
  const goldenVisaGap = threshold ? Math.max(0, threshold.amount - priceInThresholdCcy) : 0;

  const grossYieldPct = inputs.zone.grossYieldPct * BASE_OCCUPANCY;

  return {
    impliedPricePerSqm: implied,
    medianPricePerSqm: median,
    deltaPct,
    verdict: verdictFromDelta(deltaPct),
    feeRate,
    feeMinRate: fee.minRate,
    feeMaxRate: fee.maxRate,
    feeAmount,
    allInCost,
    grossYieldPct,
    netYieldPct: base.netYieldPct,
    goldenVisaEligible,
    goldenVisaGap,
    goldenVisaThreshold: threshold?.amount ?? null,
    years: base.rows,
    irrHorizon: horizonProj.irrValue,
    irr10: base.irrValue,
    sensitivity,
    negotiationLow,
    negotiationHigh: Math.max(negotiationLow, negotiationHigh),
    negotiationNote
  };
}

export function defaultPrice(zone: MemoZone, surface: number): number {
  return Math.round(zone.medianPricePerSqm * Math.max(1, surface));
}
