import { GOLDEN_VISA_AED } from '@/components/simulator/calc';
import { TAX_SOURCES } from './tax';

export const GOLDEN_VISA_THRESHOLD_AED = GOLDEN_VISA_AED;
export const PROPERTY_RESIDENCE_INCOME_AED = 10_000;

export interface GoldenVisaInput {
  totalValueAed: number;
  offPlan: boolean;
  approvedDeveloper: boolean;
  mortgaged: boolean;
  localBank: boolean;
  healthInsurance: boolean;
  jointShareAed: number | null;
}

export interface ResidenceInput {
  ownsDubaiFreehold: boolean;
  constructedHabitable: boolean;
  monthlyIncomeAed: number;
  solvent: boolean;
}

export interface EligibilityLine {
  ok: boolean;
  code: string;
}

export function checkGoldenVisa(input: GoldenVisaInput): {
  eligible: boolean;
  gapAed: number;
  lines: EligibilityLine[];
  source: string;
} {
  const value = Math.max(0, input.totalValueAed);
  const lines: EligibilityLine[] = [
    { code: 'threshold', ok: value >= GOLDEN_VISA_THRESHOLD_AED },
    { code: 'offplan', ok: !input.offPlan || input.approvedDeveloper },
    { code: 'mortgage', ok: !input.mortgaged || input.localBank },
    { code: 'insurance', ok: input.healthInsurance }
  ];
  if (input.jointShareAed != null) {
    lines.push({ code: 'share', ok: input.jointShareAed >= GOLDEN_VISA_THRESHOLD_AED });
  }
  return {
    eligible: lines.every((line) => line.ok),
    gapAed: Math.max(0, GOLDEN_VISA_THRESHOLD_AED - value),
    lines,
    source: TAX_SOURCES.goldenVisa
  };
}

export function checkPropertyResidence(input: ResidenceInput): {
  eligible: boolean;
  lines: EligibilityLine[];
} {
  const lines: EligibilityLine[] = [
    { code: 'freehold', ok: input.ownsDubaiFreehold },
    { code: 'habitable', ok: input.constructedHabitable },
    { code: 'income', ok: input.monthlyIncomeAed >= PROPERTY_RESIDENCE_INCOME_AED || input.solvent }
  ];
  return { eligible: lines.every((line) => line.ok), lines };
}
