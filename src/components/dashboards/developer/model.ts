import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import type { CurrencyCode } from '@/lib/types';

/**
 * Dashboard promoteur — modèle 100 % réel.
 * ZÉRO donnée fabriquée : chaque champ provient de la table `developer_projects`
 * (via /api/developer/projects) ou de la table `leads` (via
 * /api/workspace/developer-leads). Les seules fonctions restantes sont des
 * calculateurs (plans de paiement, conversion, scoring) appliqués à des champs réels.
 */

export type PaymentPlanId = '60/40' | '80/20' | 'post';
export type DisplayCurrency = 'MAD' | 'AED' | 'EUR';
export type LeadIntent = 'golden' | 'mre' | 'end_user' | 'yield';

/** Programme réel — projection de la ligne `developer_projects` (workspace-api). */
export interface DeveloperProgram {
  id: string;
  name: string;
  zone: string | null;
  city: string | null;
  country: 'MA' | 'AE' | null;
  unitsTotal: number;
  unitsSold: number;
  priceFrom: number | null;
  currency: 'MAD' | 'AED' | null;
  delivery: string | null;
}

/** Lead réel (table `leads`, contacts masqués côté serveur). */
export interface InvestorLead {
  id: string;
  createdAt: string;
  name: string | null;
  initials: string | null;
  budgetNative: number | null;
  currency: CurrencyCode | null;
  profile: string | null;
  source: string;
  phoneMasked: string | null;
  emailMasked: string | null;
  interest: string | null;
  interestProperty: string | null;
  intent: LeadIntent | null;
  leadScore: number;
  status: string;
}

export const GOLDEN_VISA_AED = 2_000_000;

/**
 * KPI d'un programme, dérivés uniquement des colonnes réelles :
 * units_total, units_available (→ vendus = total − disponibles), price_from.
 * GDV = prix de départ × lots totaux — méthode indicative, affichée comme telle.
 */
export function programKpis(program: DeveloperProgram) {
  const total = program.unitsTotal;
  const sold = program.unitsSold;
  const available = Math.max(0, total - sold);
  const gdv = program.priceFrom != null ? program.priceFrom * total : null;
  const absorption = total > 0 ? (sold / total) * 100 : 0;
  return { total, sold, available, gdv, absorption };
}

export function convertAmount(amount: number, from: CurrencyCode, to: DisplayCurrency): number {
  return Math.round(convert(amount, from, to, FALLBACK_RATES));
}

function priceAed(price: number, currency: CurrencyCode): number {
  return currency === 'AED' ? price : Math.round(convert(price, currency, 'AED', FALLBACK_RATES));
}

/** Entrée de gamme Golden Visa : Émirats uniquement, sur le prix « à partir de » réel. */
export function goldenVisaEntry(program: DeveloperProgram): boolean | null {
  if (program.country !== 'AE') return null;
  if (program.priceFrom == null || program.currency == null) return null;
  return priceAed(program.priceFrom, program.currency) >= GOLDEN_VISA_AED;
}

export function paymentBreakdown(price: number, plan: PaymentPlanId) {
  if (plan === '80/20') {
    return {
      bookingPct: 10,
      constructionPct: 70,
      handoverPct: 20,
      afterPct: 0,
      booking: Math.round(price * 0.1),
      construction: Math.round(price * 0.7),
      handover: Math.round(price * 0.2),
      after: 0
    };
  }
  if (plan === 'post') {
    return {
      bookingPct: 20,
      constructionPct: 40,
      handoverPct: 10,
      afterPct: 30,
      booking: Math.round(price * 0.2),
      construction: Math.round(price * 0.4),
      handover: Math.round(price * 0.1),
      after: Math.round(price * 0.3)
    };
  }
  return {
    bookingPct: 10,
    constructionPct: 50,
    handoverPct: 40,
    afterPct: 0,
    booking: Math.round(price * 0.1),
    construction: Math.round(price * 0.5),
    handover: Math.round(price * 0.4),
    after: 0
  };
}

/** Intention dérivée du profil réel du lead — jamais inventée. */
export function leadIntent(lead: Pick<InvestorLead, 'profile'>): LeadIntent | null {
  if (lead.profile === 'gulf') return 'golden';
  if (lead.profile === 'mre') return 'mre';
  if (lead.profile === 'investor') return 'yield';
  if (lead.profile === 'resident') return 'end_user';
  return null;
}

export function intentScore(intent: LeadIntent | null): number {
  if (intent === 'golden' || intent === 'mre') return 100;
  if (intent === 'yield') return 70;
  return 55;
}

/**
 * Adéquation budget : budget réel du lead vs prix de départ réel du programme,
 * convertis dans la devise du programme. 100 si le budget couvre l'entrée de gamme.
 */
export function budgetFit(lead: InvestorLead, program: DeveloperProgram | null): number | null {
  if (!program || program.priceFrom == null || program.currency == null || lead.budgetNative == null || lead.currency == null) {
    return null;
  }
  const budget =
    lead.currency === program.currency
      ? lead.budgetNative
      : convertAmount(lead.budgetNative, lead.currency, program.currency);
  if (budget >= program.priceFrom) return 100;
  return Math.max(0, Math.round((budget / program.priceFrom) * 100));
}

export function leadScore(lead: InvestorLead, program: DeveloperProgram | null): number | null {
  if (!program) return null;
  const fit = budgetFit(lead, program);
  if (fit == null) return null;
  return Math.round(0.6 * fit + 0.4 * intentScore(lead.intent));
}
