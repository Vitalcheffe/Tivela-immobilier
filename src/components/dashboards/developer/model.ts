import { agencies } from '@/data/agencies';
import { developments, startingPriceNative, type Development } from '@/data/developments';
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

const PROGRAM_SLUGS = [
  'cedres-bouskoura-villas',
  'anfa-golf-residences',
  'hills-fairway-residences',
  'palm-gateway-sky',
  'creek-rise-peak'
] as const;

function programFromDev(dev: Development): DeveloperProgram {
  return {
    id: dev.slug,
    slug: dev.slug,
    name: dev.name,
    developer: dev.developer,
    city: dev.city,
    zone: dev.neighborhood,
    country: dev.market,
    currency: dev.market === 'MA' ? 'MAD' : 'AED',
    delivery: dev.delivery,
    image: dev.gallery[0]?.src ?? '/media/editorial/villa-white-pool.jpg',
    phases: dev.market === 'MA' ? ['Phase A', 'Phase B'] : ['Tower 1', 'Tower 2']
  };
}

export const DEVELOPER_PROGRAMS: DeveloperProgram[] = PROGRAM_SLUGS.map((slug) => {
  const dev = developments.find((d) => d.slug === slug);
  if (!dev) throw new Error(`Missing development ${slug}`);
  return programFromDev(dev);
});

function typologyFor(dev: Development, index: number): UnitTypology {
  if (dev.bedroomsMax >= 4 && dev.surfaceMin >= 280) return 'villa';
  if (index % 11 === 0 && dev.surfaceMax >= 160) return 'penthouse';
  if (dev.bedroomsMin <= 2 && index % 2 === 0) return '2br';
  return '3br';
}

function statusFor(index: number, total: number, soldShare: number): UnitStatus {
  const soldCut = Math.round(soldShare * total);
  const reservedCut = soldCut + Math.max(2, Math.round(total * 0.12));
  const optionCut = reservedCut + Math.max(2, Math.round(total * 0.08));
  if (index < soldCut) return 'vendu';
  if (index < reservedCut) return 'reserve';
  if (index < optionCut) return 'optionne';
  return 'disponible';
}

function buildUnits(dev: Development): OffPlanUnit[] {
  const program = programFromDev(dev);
  const stock = dev.units.reduce((sum, u) => sum + u.total, 0);
  const soldHint = dev.units.reduce((sum, u) => sum + (u.total - u.available), 0);
  const soldShare = Math.min(0.68, Math.max(0.42, soldHint / Math.max(stock, 1)));
  const total = Math.min(36, stock);
  const start = startingPriceNative(dev);
  const units: OffPlanUnit[] = [];
  for (let i = 0; i < total; i += 1) {
    const typology = typologyFor(dev, i);
    const bedrooms = typology === 'villa' ? 4 + (i % 2) : typology === 'penthouse' ? 3 : typology === '2br' ? 2 : 3;
    const surface = Math.round(dev.surfaceMin + ((dev.surfaceMax - dev.surfaceMin) * (i % 7)) / 6);
    let price = Math.round(start * (1 + (i % 9) * 0.035 + (typology === 'penthouse' ? 0.18 : 0) + (typology === 'villa' ? 0.08 : 0)));
    if (dev.slug === 'creek-rise-peak' && typology === '2br' && i % 4 === 0) {
      price = 1_860_000 + (i % 3) * 40_000;
    }
    const code = String(i + 1).padStart(2, '0');
    units.push({
      id: `${dev.slug}-${code}`,
      code,
      programId: program.id,
      phase: program.phases[i % program.phases.length],
      typology,
      bedrooms,
      surfaceSqm: surface,
      priceNative: price,
      status: statusFor(i, total, soldShare)
    });
  }
  return units;
}

export const DEVELOPER_UNITS: OffPlanUnit[] = PROGRAM_SLUGS.flatMap((slug) => {
  const dev = developments.find((d) => d.slug === slug);
  if (!dev) return [];
  return buildUnits(dev);
});

const BROKER_SLUGS = [
  'cedres-golf-bouskoura',
  'maison-anfa-privee',
  'californie-private-desk',
  'palmeraie-atelier',
  'palm-signature-advisory',
  'hills-family-office',
  'marina-close-studio',
  'creek-offplan-house'
] as const;

const BROKER_STATS: Record<string, { leads: number; closed: number; on: boolean; fee: number }> = {
  'cedres-golf-bouskoura': { leads: 28, closed: 9, on: true, fee: 3.5 },
  'maison-anfa-privee': { leads: 34, closed: 12, on: true, fee: 4 },
  'californie-private-desk': { leads: 11, closed: 3, on: false, fee: 3 },
  'palmeraie-atelier': { leads: 9, closed: 2, on: false, fee: 3.5 },
  'palm-signature-advisory': { leads: 41, closed: 14, on: true, fee: 4.5 },
  'hills-family-office': { leads: 22, closed: 8, on: true, fee: 4 },
  'marina-close-studio': { leads: 16, closed: 3, on: false, fee: 3 },
  'creek-offplan-house': { leads: 19, closed: 6, on: true, fee: 5 }
};

export const DEFAULT_BROKERS: BrokerSeat[] = BROKER_SLUGS.map((slug) => {
  const stats = BROKER_STATS[slug];
  return {
    slug,
    enabled: stats.on,
    commissionPct: stats.fee,
    leadsBrought: stats.leads,
    unitsClosed: stats.closed
  };
});

export function brokerProfile(slug: string) {
  return agencies.find((a) => a.slug === slug);
}

export const INVESTOR_LEADS: InvestorLead[] = [
  {
    id: 'L-01',
    name: 'Amine R.',
    initials: 'AR',
    city: 'Casablanca',
    budgetNative: 9_400_000,
    currency: 'MAD',
    source: 'simulator',
    intent: 'end_user',
    phoneMasked: '+212 6•• ••• •41',
    programId: 'cedres-bouskoura-villas'
  },
  {
    id: 'L-02',
    name: 'Sofia L.',
    initials: 'SL',
    city: 'Paris',
    budgetNative: 11_200_000,
    currency: 'MAD',
    source: 'brochure',
    intent: 'mre',
    phoneMasked: '+33 6•• ••• •24',
    programId: 'cedres-bouskoura-villas'
  },
  {
    id: 'L-03',
    name: 'James W.',
    initials: 'JW',
    city: 'London',
    budgetNative: 3_100_000,
    currency: 'AED',
    source: 'simulator',
    intent: 'golden',
    phoneMasked: '+44 7••• ••••62',
    programId: 'hills-fairway-residences'
  },
  {
    id: 'L-04',
    name: 'Fatima Z.',
    initials: 'FZ',
    city: 'Riyadh',
    budgetNative: 7_400_000,
    currency: 'AED',
    source: 'brochure',
    intent: 'golden',
    phoneMasked: '+966 5• ••• ••40',
    programId: 'palm-gateway-sky'
  },
  {
    id: 'L-05',
    name: 'Nadia K.',
    initials: 'NK',
    city: 'Rabat',
    budgetNative: 5_600_000,
    currency: 'MAD',
    source: 'simulator',
    intent: 'mre',
    phoneMasked: '+212 6•• ••• •07',
    programId: 'anfa-golf-residences'
  },
  {
    id: 'L-06',
    name: 'Helena P.',
    initials: 'HP',
    city: 'Lisbon',
    budgetNative: 2_200_000,
    currency: 'AED',
    source: 'brochure',
    intent: 'yield',
    phoneMasked: '+351 9•• ••• •16',
    programId: 'hills-fairway-residences'
  },
  {
    id: 'L-07',
    name: 'Omar H.',
    initials: 'OH',
    city: 'Dubai',
    budgetNative: 1_950_000,
    currency: 'AED',
    source: 'simulator',
    intent: 'end_user',
    phoneMasked: '+971 5• ••• ••18',
    programId: 'creek-rise-peak'
  }
];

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
    image: '/media/editorial/villa-horizon.jpg',
    phases: country === 'AE' ? ['Tower 1', 'Tower 2'] : ['Phase A', 'Phase B']
  };
}
