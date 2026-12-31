import { formatDesk, convertDesk, type DeskCurrency } from './money';
import type { TeamMember, WorkspaceLead, WorkspaceMandate, WorkspacePitch } from '@/lib/workspace-api';

export type AgencyStage = 'lead' | 'pitched' | 'visit' | 'offer' | 'closing';
export type AgencyMarket = 'all' | 'MA' | 'AE';
export type SeatRole = 'owner' | 'manager' | 'agent' | 'assistant';
export type PitchState = 'idle' | 'sending' | 'sent' | 'error' | 'exists' | 'unauthorized';

export const STAGE_ORDER: AgencyStage[] = ['lead', 'pitched', 'visit', 'offer', 'closing'];

/** Stage probabilities used in Weighted Pipeline Volume. Documented on every KPI card. */
export const STAGE_PROBABILITY: Record<AgencyStage, number> = {
  lead: 0.12,
  pitched: 0.22,
  visit: 0.4,
  offer: 0.7,
  closing: 0.92
};

/** SLA targets (policy), compared against real waiting hours computed from created_at. */
export const STAGE_SLA_HOURS: Record<AgencyStage, number> = {
  lead: 4,
  pitched: 24,
  visit: 48,
  offer: 72,
  closing: 120
};

export interface Localized {
  fr: string;
  en: string;
  ar: string;
}

export interface AgencyDeal {
  id: string;
  stage: AgencyStage;
  title: Localized;
  zone: string | null;
  city: string | null;
  country: 'MA' | 'AE' | null;
  price: number;
  currency: 'MAD' | 'AED' | null;
  buyerName: string | null;
  buyerMasked: string | null;
  waitingHours: number;
  createdAt: string;
  leadScore: number;
  nextAction: Localized;
}

export interface AgencySeat {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: SeatRole;
  active: boolean;
  stats?: TeamMember['stats'];
}

export interface OpenMandate {
  id: string;
  listingId: string;
  sellerId: string;
  title: Localized;
  city: string;
  country: 'MA' | 'AE' | null;
  price: number;
  currency: 'MAD' | 'AED' | null;
  verified: boolean;
  waitingHours: number;
  pitchesIn: number;
  createdAt: string;
}

export interface SubmittedPitch {
  listingId: string;
  commissionPct: number;
  exclusivityDays: number;
  marketing: string;
  at: string;
}

const GENERIC_TITLE: Localized = { fr: 'Demande client', en: 'Client request', ar: 'طلب عميل' };

const PROFILE_LABELS: Record<string, Localized> = {
  resident: { fr: 'Résident', en: 'Resident', ar: 'مقيم' },
  mre: { fr: 'MRE', en: 'MRE', ar: 'من الجالية المغربية' },
  gulf: { fr: 'Golfe', en: 'Gulf', ar: 'خليجي' },
  europe: { fr: 'Europe', en: 'Europe', ar: 'أوروبي' },
  investor: { fr: 'Investisseur', en: 'Investor', ar: 'مستثمر' }
};

const NEXT_ACTION_BY_STAGE: Record<AgencyStage, Localized> = {
  lead: { fr: 'Qualifiez la demande sous 4 h', en: 'Qualify the request within 4 h', ar: 'أهّلوا الطلب خلال 4 ساعات' },
  pitched: { fr: 'Relancez après le premier contact', en: 'Follow up after first contact', ar: 'تابعوا بعد أول تواصل' },
  visit: { fr: 'Confirmez la visite', en: 'Confirm the viewing', ar: 'أكّدوا الزيارة' },
  offer: { fr: 'Préparez l’offre', en: 'Prepare the offer', ar: 'جهّزوا العرض' },
  closing: { fr: 'Accompagnez la signature', en: 'Guide the signature', ar: 'رافقوا التوقيع' }
};

const COUNTRY_BY_CITY: Record<string, 'MA' | 'AE'> = {
  casablanca: 'MA',
  bouskoura: 'MA',
  marrakech: 'MA',
  rabat: 'MA',
  tanger: 'MA',
  agadir: 'MA',
  dubai: 'AE',
  'abu dhabi': 'AE',
  'ras al khaimah': 'AE',
  sharjah: 'AE'
};

export function countryForCity(city: string | null): 'MA' | 'AE' | null {
  if (!city) return null;
  return COUNTRY_BY_CITY[city.trim().toLowerCase()] ?? null;
}

export function hoursSince(iso: string, nowMs: number = Date.now()): number {
  const at = Date.parse(iso);
  if (!Number.isFinite(at)) return 0;
  return Math.max(0, (nowMs - at) / 3_600_000);
}

/** leads.status (réel) → étape pipeline. new→lead, contacted→pitched, qualified→offer, visit→visit, closed→closing. */
export function leadStatusToStage(status: string): AgencyStage {
  switch (status) {
    case 'contacted':
    case 'qualified':
      return 'pitched';
    case 'visit':
      return 'visit';
    case 'offer':
      return 'offer';
    case 'won':
    case 'closed':
      return 'closing';
    case 'lost':
      return 'closing';
    case 'new':
    default:
      return 'lead';
  }
}

/** Mapping helper : lignes leads réelles (API) → cartes pipeline. Zéro fabrication. */
export function mapApiLeads(rows: WorkspaceLead[], nowMs: number = Date.now()): AgencyDeal[] {
  return rows.map((lead) => {
    const stage = leadStatusToStage(lead.status);
    const title: Localized = lead.interest
      ? { fr: lead.interest, en: lead.interest, ar: lead.interest }
      : (lead.profile ? PROFILE_LABELS[lead.profile] ?? GENERIC_TITLE : GENERIC_TITLE);
    return {
      id: lead.id,
      stage,
      title,
      zone: lead.interestProperty,
      city: null,
      country: null,
      price: lead.budget ?? 0,
      currency: lead.currency,
      buyerName: lead.name,
      buyerMasked: lead.phoneMasked ?? lead.emailMasked,
      waitingHours: hoursSince(lead.createdAt, nowMs),
      createdAt: lead.createdAt,
      leadScore: lead.leadScore,
      nextAction: NEXT_ACTION_BY_STAGE[stage]
    };
  });
}

/** Mapping helper : mandats réels (seller_mandates via API) → place des mandats. */
export function mapApiMandates(rows: WorkspaceMandate[], nowMs: number = Date.now()): OpenMandate[] {
  return rows.map((mandate) => ({
    id: mandate.id,
    listingId: mandate.id,
    sellerId: mandate.ownerRef,
    title: { fr: mandate.propertyType, en: mandate.propertyType, ar: mandate.propertyType },
    city: mandate.city,
    country: countryForCity(mandate.city),
    price: mandate.targetPrice,
    currency: null,
    verified: mandate.verified,
    waitingHours: hoursSince(mandate.createdAt, nowMs),
    pitchesIn: mandate.pitchesIn,
    createdAt: mandate.createdAt
  }));
}

/** Mapping helper : sièges réels (agency_seats via API) → roster équipe. */
export function mapTeamMembers(members: TeamMember[]): AgencySeat[] {
  return members.map((member) => ({
    id: member.id,
    name: member.name,
    initials: member.initials,
    email: member.email,
    role: member.role,
    active: member.active,
    stats: member.stats ?? null
  }));
}

/** Win-rate réel depuis mandate_pitches : acceptés ÷ propositions. */
export function mandatesWonVsPitched(pitches: WorkspacePitch[]): { won: number; pitched: number; rate: number } {
  const pitched = pitches.length;
  const won = pitches.filter((p) => p.status === 'accepted').length;
  return { won, pitched, rate: pitched === 0 ? 0 : won / pitched };
}

export function pitchedListingIds(pitches: WorkspacePitch[]): Set<string> {
  return new Set(pitches.map((p) => p.listingId));
}

export function nextStage(stage: AgencyStage): AgencyStage | null {
  const i = STAGE_ORDER.indexOf(stage);
  if (i < 0 || i === STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[i + 1];
}

export function filterDeals(deals: AgencyDeal[], market: AgencyMarket): AgencyDeal[] {
  if (market === 'all') return deals;
  return deals.filter((d) => d.country === market);
}

export function weightedPipelineVolume(deals: AgencyDeal[], display: DeskCurrency): number {
  return deals.reduce((sum, deal) => {
    if (!deal.currency) return sum;
    return sum + convertDesk(deal.price, deal.currency, display) * STAGE_PROBABILITY[deal.stage];
  }, 0);
}

export function pipelineGross(deals: AgencyDeal[], display: DeskCurrency): number {
  return deals.reduce((sum, deal) => {
    if (!deal.currency) return sum;
    return sum + convertDesk(deal.price, deal.currency, display);
  }, 0);
}

export function avgWaitingHours(deals: AgencyDeal[]): number {
  if (!deals.length) return 0;
  return deals.reduce((sum, d) => sum + d.waitingHours, 0) / deals.length;
}

export function slaBreaches(deals: AgencyDeal[]): AgencyDeal[] {
  return deals.filter((d) => d.waitingHours > STAGE_SLA_HOURS[d.stage]);
}

export function seatUtilization(used: number, max: number): { used: number; max: number; ratio: number } {
  return { used, max, ratio: max === 0 ? 0 : used / max };
}

export function waitingVerifiedMandates(mandates: OpenMandate[], pitchedIds: Set<string>): OpenMandate[] {
  return mandates.filter((m) => m.verified && !pitchedIds.has(m.listingId));
}

export function nextBestAction(
  deals: AgencyDeal[],
  mandates: OpenMandate[],
  pitchedIds: Set<string>
): { kind: 'mandates' | 'sla' | 'visit' | 'closing'; count: number; dealId?: string } | null {
  const waiting = waitingVerifiedMandates(mandates, pitchedIds);
  if (waiting.length) return { kind: 'mandates', count: waiting.length };
  const breaches = slaBreaches(deals);
  if (breaches.length) return { kind: 'sla', count: breaches.length, dealId: breaches[0]?.id };
  const visits = deals.filter((d) => d.stage === 'visit');
  if (visits.length) return { kind: 'visit', count: visits.length, dealId: visits[0]?.id };
  const closing = deals.filter((d) => d.stage === 'closing');
  if (closing.length) return { kind: 'closing', count: closing.length, dealId: closing[0]?.id };
  return null;
}

/** Prix réel : converti si la devise est connue, sinon montant brut sans suffixe. */
export function formatPrice(
  price: number,
  currency: 'MAD' | 'AED' | null,
  display: DeskCurrency,
  locale: string,
  compact = false
): string {
  if (currency) return formatDesk(price, currency, display, locale, undefined, compact);
  if (!price) return '—';
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA', {
    notation: compact && Math.abs(price) >= 1_000_000 ? 'compact' : 'standard',
    maximumFractionDigits: 1
  }).format(price);
}

/**
 * WhatsApp : le script est réel, le numéro ne l'est pas tant que le contact
 * n'est pas déverrouillé (aucun numéro inventé — lien sans destinataire).
 */
export function agencyWhatsappHref(deal: AgencyDeal, locale: string): string {
  const title = locPick(deal.title, locale);
  const text =
    locale === 'ar'
      ? `مرحباً، أتابع ملف ${title} عبر Tivela. هل يمكن تأكيد الخطوة التالية؟`
      : locale === 'en'
        ? `Hello, I am following ${title} on Tivela. Can we confirm the next step?`
        : `Bonjour, je suis le dossier ${title} sur Tivela. Pouvons-nous confirmer la prochaine étape ?`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function locPick(text: Localized, locale: string): string {
  if (locale === 'ar') return text.ar;
  if (locale === 'en') return text.en;
  return text.fr;
}
