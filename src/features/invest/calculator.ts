import {
  computeMortgage,
  computeNotaryFees,
  computeUaeFees,
  DEFAULT_MORTGAGE_RATE,
  type UaeEmirate
} from '@/components/simulator/calc';
import {
  dubaiHousingFee,
  dubaiIndividualRentalTax,
  moroccoCommunalServicesTax,
  moroccoHabitationTax,
  moroccoRentalTax
} from './tax';

export type InvestCountry = 'MA' | 'AE';
export type RentalScenario = 'long' | 'short';
export type OccupancyUse = 'investment' | 'primary';
export type MoroccoTaxRegime = 'bareme' | 'liberatoire';

export interface InvestInput {
  country: InvestCountry;
  price: number;
  surface: number;
  monthlyRentLong: number;
  nightlyRate: number;
  occupancyPct: number;
  vacancyPct: number;
  chargesPct: number;
  managementPct: number;
  downPct: number;
  ratePct: number;
  years: number;
  scenario: RentalScenario;
  use: OccupancyUse;
  mre: boolean;
  tanger: boolean;
  rentalValueAnnual: number;
  taxRegime: MoroccoTaxRegime;
  emirate: UaeEmirate;
}

export interface InvestResult {
  acquisitionFees: number;
  totalAcquisition: number;
  monthlyMortgage: number;
  annualRentGross: number;
  vacancyLoss: number;
  charges: number;
  management: number;
  rentalTax: number;
  holdingTax: number;
  housingFee: number;
  annualNetOperating: number;
  annualCashflow: number;
  monthlyCashflow: number;
  grossYieldPct: number;
  netYieldPct: number;
  cashOnCashPct: number;
}

export const DEFAULT_INVEST: InvestInput = {
  country: 'MA',
  price: 2_500_000,
  surface: 120,
  monthlyRentLong: 12_000,
  nightlyRate: 900,
  occupancyPct: 62,
  vacancyPct: 8,
  chargesPct: 8,
  managementPct: 0,
  downPct: 20,
  ratePct: DEFAULT_MORTGAGE_RATE,
  years: 20,
  scenario: 'long',
  use: 'investment',
  mre: false,
  tanger: false,
  rentalValueAnnual: 0,
  taxRegime: 'liberatoire',
  emirate: 'dubai'
};

export function annualRentOf(input: InvestInput): number {
  if (input.scenario === 'short') {
    const nights = 365 * (Math.min(100, Math.max(0, input.occupancyPct)) / 100);
    return Math.max(0, input.nightlyRate) * nights;
  }
  return Math.max(0, input.monthlyRentLong) * 12;
}

export function computeInvestment(input: InvestInput): InvestResult {
  const price = Math.max(0, input.price);
  const acquisitionFees =
    input.country === 'MA' ? computeNotaryFees(price).totalFees : computeUaeFees(input.emirate, price).totalFees;
  const totalAcquisition = price + acquisitionFees;
  const mortgage = computeMortgage(price, input.downPct, input.ratePct, input.years);
  const gross = annualRentOf(input);
  const vacancyLoss = gross * (Math.min(80, Math.max(0, input.vacancyPct)) / 100);
  const collected = Math.max(0, gross - vacancyLoss);
  const charges = collected * (Math.min(80, Math.max(0, input.chargesPct)) / 100);
  const management = collected * (Math.min(80, Math.max(0, input.managementPct)) / 100);
  const rentalValue = input.rentalValueAnnual > 0 ? input.rentalValueAnnual : collected;

  let rentalTax = 0;
  let holdingTax = 0;
  let housingFee = 0;
  if (input.country === 'MA') {
    rentalTax = input.use === 'investment' ? moroccoRentalTax(collected, input.taxRegime) : 0;
    const primary = input.use === 'primary';
    holdingTax =
      moroccoHabitationTax(rentalValue, primary, input.tanger) + moroccoCommunalServicesTax(rentalValue, true);
  } else {
    rentalTax = dubaiIndividualRentalTax();
    housingFee = input.use === 'primary' ? dubaiHousingFee(rentalValue) : 0;
  }

  const annualNetOperating = collected - charges - management - rentalTax - holdingTax - housingFee;
  const annualDebt = mortgage.monthly * 12;
  const annualCashflow = annualNetOperating - annualDebt;
  const cashIn = price * (input.downPct / 100) + acquisitionFees;

  return {
    acquisitionFees,
    totalAcquisition,
    monthlyMortgage: mortgage.monthly,
    annualRentGross: gross,
    vacancyLoss,
    charges,
    management,
    rentalTax,
    holdingTax,
    housingFee,
    annualNetOperating,
    annualCashflow,
    monthlyCashflow: annualCashflow / 12,
    grossYieldPct: totalAcquisition > 0 ? (gross / totalAcquisition) * 100 : 0,
    netYieldPct: totalAcquisition > 0 ? (annualNetOperating / totalAcquisition) * 100 : 0,
    cashOnCashPct: cashIn > 0 ? (annualCashflow / cashIn) * 100 : 0
  };
}
