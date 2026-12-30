import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import type { CurrencyCode } from '@/lib/types';

export type UnitStatus = 'disponible' | 'optionne' | 'reserve' | 'vendu';
export type UnitTypology = 'villa' | 'penthouse' | '2br' | '3br';
export type PaymentPlanId = '60/40' | '80/20' | 'post';
export type DisplayCurrency = 'MAD' | 'AED' | 'EUR';
export type LeadSource = 'brochure' | 'simulator';
export type LeadIntent = 'golden' | 'mre' | 'end_user' | 'yield';

export interface DeveloperProgram {
  id: string;
  slug: string;
  name: { fr: string; en: string; ar: string };
  developer: string;
  city: { fr: string; en: string; ar: string };
  zone: { fr: string; en: string; ar: string };
  country: 'MA' | 'AE';
  currency: 'MAD' | 'AED';
  delivery: string;
  image: string;
  phases: string[];
}

export interface OffPlanUnit {
  id: string;
  code: string;
  programId: string;
  phase: string;
  typology: UnitTypology;
  bedrooms: number;
  surfaceSqm: number;
  priceNative: number;
  status: UnitStatus;
}

export interface BrokerSeat {
  slug: string;
  enabled: boolean;
  commissionPct: number;
  leadsBrought: number;
  unitsClosed: number;
}

export interface InvestorLead {
  id: string;
  name: string;
  initials: string;
  city: string;
  budgetNative: number;
  currency: 'MAD' | 'AED';
  source: LeadSource;
  intent: LeadIntent;
  phoneMasked: string;
  programId: string;
}

export const GOLDEN_VISA_AED = 2_000_000;

export const DEVELOPER_PROGRAMS: DeveloperProgram[] = [];

export const DEVELOPER_UNITS: OffPlanUnit[] = [];

export const DEFAULT_BROKERS: BrokerSeat[] = [];

export function brokerProfile(_slug: string) {
  return undefined;
}

export const INVESTOR_LEADS: InvestorLead[] = [];
export function unitsFor(programId: string, units: OffPlanUnit[] = DEVELOPER_UNITS) {
  return units.filter((u) => u.programId === programId);
}

export function programKpis(programId: string, units: OffPlanUnit[]) {
  const rows = unitsFor(programId, units);
  const total = rows.length;
  const sold = rows.filter((u) => u.status === 'vendu').length;
  const reserved = rows.filter((u) => u.status === 'reserve' || u.status === 'optionne').length;
  const available = rows.filter((u) => u.status === 'disponible').length;
  const gdv = rows.reduce((sum, u) => sum + u.priceNative, 0);
  const realized = rows.filter((u) => u.status === 'vendu').reduce((sum, u) => sum + u.priceNative, 0);
  const absorption = total === 0 ? 0 : (sold / total) * 100;
  return { total, sold, reserved, available, gdv, realized, absorption };
}

export function convertAmount(amount: number, from: CurrencyCode, to: DisplayCurrency): number {
  return Math.round(convert(amount, from, to, FALLBACK_RATES));
}

export function unitPriceAed(unit: OffPlanUnit, program: DeveloperProgram): number {
  return program.currency === 'AED' ? unit.priceNative : Math.round(convert(unit.priceNative, 'MAD', 'AED', FALLBACK_RATES));
}

export function goldenVisaEligible(unit: OffPlanUnit, program: DeveloperProgram): boolean | null {
  if (program.country !== 'AE') return null;
  return unitPriceAed(unit, program) >= GOLDEN_VISA_AED;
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

export function budgetFit(lead: InvestorLead, program: DeveloperProgram, units: OffPlanUnit[]): number {
  const rows = unitsFor(program.id, units).filter((u) => u.status !== 'vendu');
  if (!rows.length) return 0;
  const floor = Math.min(...rows.map((u) => convertAmount(u.priceNative, program.currency, lead.currency === 'AED' ? 'AED' : 'MAD')));
  const budget = lead.currency === program.currency ? lead.budgetNative : convertAmount(lead.budgetNative, lead.currency, program.currency === 'AED' ? 'AED' : 'MAD');
  if (budget >= floor) return 100;
  const ratio = budget / floor;
  return Math.max(0, Math.round(ratio * 100));
}

export function intentScore(intent: LeadIntent): number {
  return intent === 'golden' || intent === 'mre' ? 100 : 55;
}

export function leadScore(lead: InvestorLead, program: DeveloperProgram, units: OffPlanUnit[]): number {
  return Math.round(0.6 * budgetFit(lead, program, units) + 0.4 * intentScore(lead.intent));
}

export function brokerConversion(seat: BrokerSeat): number {
  if (seat.leadsBrought === 0) return 0;
  return (seat.unitsClosed / seat.leadsBrought) * 100;
}

export function mapApiProject(raw: Record<string, unknown>): DeveloperProgram | null {
  const slug = typeof raw.slug === 'string' ? raw.slug : typeof raw.id === 'string' ? raw.id : null;
  const title = typeof raw.title === 'string' ? raw.title : typeof raw.name === 'string' ? raw.name : null;
  if (!slug || !title) return null;
  const existing = DEVELOPER_PROGRAMS.find((p) => p.slug === slug);
  if (existing) return existing;
  const country = raw.country === 'AE' ? 'AE' : 'MA';
  return {
    id: slug,
    slug,
    name: { fr: title, en: title, ar: title },
    developer: typeof raw.developer === 'string' ? raw.developer : 'Tivela',
    city: {
      fr: typeof raw.city === 'string' ? raw.city : country === 'AE' ? 'Dubaï' : 'Casablanca',
      en: typeof raw.city === 'string' ? raw.city : country === 'AE' ? 'Dubai' : 'Casablanca',
      ar: typeof raw.city === 'string' ? raw.city : country === 'AE' ? 'دبي' : 'الدار البيضاء'
    },
    zone: {
      fr: typeof raw.zone === 'string' ? raw.zone : '',
      en: typeof raw.zone === 'string' ? raw.zone : '',
      ar: typeof raw.zone === 'string' ? raw.zone : ''
    },
    country,
    currency: country === 'AE' ? 'AED' : 'MAD',
    delivery: typeof raw.delivery_quarter === 'string' ? raw.delivery_quarter : '—',
    image: '/media/editorial/villa-horizon.webp',
    phases: country === 'AE' ? ['Tower 1', 'Tower 2'] : ['Phase A', 'Phase B']
  };
}
