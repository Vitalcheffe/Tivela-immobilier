import { convertDesk, formatDesk, type DeskCurrency } from './money';
import type { WorkspaceLead, WorkspaceMandate, WorkspacePitch } from '@/lib/workspace-api';

export type MarketSide = 'all' | 'MA' | 'AE';
export type ScriptLang = 'fr' | 'en' | 'ar';

export interface Localized {
  fr: string;
  en: string;
  ar: string;
}

export interface RadarMandate {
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

export interface BuyerMatch {
  id: string;
  name: string;
  budget: number;
  currency: 'MAD' | 'AED' | null;
  intent: Localized;
  score: number;
  phoneMasked: string | null;
}

export interface DailyAction {
  id: 'pitch' | 'whatsapp' | 'visit';
  title: Localized;
  detail: Localized;
  done: boolean;
}

export const AGENT_CITIES: { id: string; country: 'MA' | 'AE'; label: Localized }[] = [
  { id: 'Casablanca', country: 'MA', label: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' } },
  { id: 'Bouskoura', country: 'MA', label: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' } },
  { id: 'Marrakech', country: 'MA', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' } },
  { id: 'Rabat', country: 'MA', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' } },
  { id: 'Tanger', country: 'MA', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' } },
  { id: 'Agadir', country: 'MA', label: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' } },
  { id: 'Dubai', country: 'AE', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' } },
  { id: 'Abu Dhabi', country: 'AE', label: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' } },
  { id: 'Ras Al Khaimah', country: 'AE', label: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' } },
  { id: 'Sharjah', country: 'AE', label: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' } }
];

/** Valeur par défaut du champ commission du formulaire de pitch (réglage UI, pas une donnée). */
export const DEFAULT_COMMISSION_PCT = 2.5;

/** Traditional agency split kept by the agent: 40–50 %. Midpoint 45 %. */
export const TRADITIONAL_AGENT_KEEP = 0.45;
/** Tivela independent: agent keeps 85–90 % after platform fee. Default 88 %. */
export const TIVELA_AGENT_KEEP = 0.88;
export const TIVELA_PLATFORM_FEE = 0.12;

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

const GENERIC_INTENT: Localized = { fr: 'Demande à qualifier', en: 'Request to qualify', ar: 'طلب للتأهيل' };

const PROFILE_LABELS: Record<string, Localized> = {
  resident: { fr: 'Résident', en: 'Resident', ar: 'مقيم' },
  mre: { fr: 'MRE', en: 'MRE', ar: 'من الجالية المغربية' },
  gulf: { fr: 'Golfe', en: 'Gulf', ar: 'خليجي' },
  europe: { fr: 'Europe', en: 'Europe', ar: 'أوروبي' },
  investor: { fr: 'Investisseur', en: 'Investor', ar: 'مستثمر' }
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

/** Mapping helper : mandats réels (seller_mandates via API) → radar. Zéro fabrication. */
export function mapApiMandates(rows: WorkspaceMandate[], nowMs: number = Date.now()): RadarMandate[] {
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

/** Mapping helper : leads réels → fiches matching acheteurs (contacts masqués RGPD). */
export function mapLeadsToMatches(rows: WorkspaceLead[]): BuyerMatch[] {
  return rows.map((lead) => ({
    id: lead.id,
    name: lead.name ?? '—',
    budget: lead.budget ?? 0,
    currency: lead.currency,
    intent: lead.interest
      ? { fr: lead.interest, en: lead.interest, ar: lead.interest }
      : lead.profile
        ? PROFILE_LABELS[lead.profile] ?? GENERIC_INTENT
        : GENERIC_INTENT,
    score: lead.leadScore,
    phoneMasked: lead.phoneMasked ?? lead.emailMasked
  }));
}

export function pitchedListingIds(pitches: WorkspacePitch[]): Set<string> {
  return new Set(pitches.map((p) => p.listingId));
}

const PROTOCOL = {
  pitchTitle: { fr: 'Pitcher un mandat ouvert', en: 'Pitch an open mandate', ar: 'تقديم عرض على وكالة مفتوحة' },
  pitchDetailReal: { fr: '{n} mandat(s) réel(s) encore à pitcher{extra}.', en: '{n} real mandate(s) still to pitch{extra}.', ar: '{n} وكالة حقيقية بعدُ بدون عرضكم{extra}.' },
  pitchDetailDone: { fr: 'Tous les mandats visibles ont déjà reçu votre proposition.', en: 'All visible mandates already carry your proposal.', ar: 'كل الوكالات الظاهرة استلمت عرضكم.' },
  pitchDetailEmpty: { fr: 'Aucun mandat ouvert pour l’instant — surveillez le radar, il se remplit dès qu’un vendeur publie.', en: 'No open mandate yet — watch the radar, it fills as soon as a seller publishes.', ar: 'لا وكالات مفتوحة بعد — راقبوا الرادار، يمتلئ حالما ينشر بائع.' },
  whatsappTitle: { fr: 'Relancer vos leads qualifiés', en: 'Follow up your qualified leads', ar: 'متابعة العملاء المؤهلين' },
  whatsappDetailReal: { fr: '{n} lead(s) réel(s) en attente de relance.', en: '{n} real lead(s) awaiting a follow-up.', ar: '{n} عميل حقيقي في انتظار المتابعة.' },
  whatsappDetailEmpty: { fr: 'Aucun lead réel à relancer — les demandes du site arrivent ici dès leur capture.', en: 'No real lead to follow up yet — site requests land here once captured.', ar: 'لا عميل حقيقي للمتابعة — تصل طلبات الموقع هنا حالما تُسجَّل.' },
  visitTitle: { fr: 'Confirmer les visites en cours', en: 'Confirm ongoing viewings', ar: 'تأكيد الزيارات الجارية' },
  visitDetailReal: { fr: '{n} visite(s) en cours sur vos leads réels.', en: '{n} viewing(s) in progress on your real leads.', ar: '{n} زيارة جارية على عملائكم الحقيقيين.' },
  visitDetailEmpty: { fr: 'Aucune visite programmée — proposez une visite à un lead qualifié.', en: 'No viewing booked — offer a viewing to a qualified lead.', ar: 'لا زيارة مبرمجة — اقترحوا زيارة على عميل مؤهَّل.' }
} satisfies Record<string, Localized>;

function withCount(text: Localized, n: number, extra = ''): Localized {
  return {
    fr: text.fr.replace('{n}', String(n)).replace('{extra}', extra),
    en: text.en.replace('{n}', String(n)).replace('{extra}', extra),
    ar: text.ar.replace('{n}', String(n)).replace('{extra}', extra)
  };
}

/**
 * Routine du jour GÉNÉRÉE uniquement à partir des lignes réelles
 * (mandats ouverts, leads par statut, pitches déjà envoyés).
 * Sans données : protocole guidé, sans aucun objet fabriqué.
 */
export function buildDailyActions(
  mandates: RadarMandate[],
  leads: WorkspaceLead[],
  pitchedIds: Set<string>
): DailyAction[] {
  const toPitch = mandates.filter((m) => !pitchedIds.has(m.listingId));
  const cities = Array.from(new Set(mandates.map((m) => m.city).filter(Boolean))).slice(0, 3).join(', ');
  const actions: DailyAction[] = [];

  if (mandates.length === 0) {
    actions.push({ id: 'pitch', title: PROTOCOL.pitchTitle, detail: PROTOCOL.pitchDetailEmpty, done: false });
  } else if (toPitch.length === 0) {
    actions.push({ id: 'pitch', title: PROTOCOL.pitchTitle, detail: PROTOCOL.pitchDetailDone, done: false });
  } else {
    actions.push({
      id: 'pitch',
      title: PROTOCOL.pitchTitle,
      detail: withCount(PROTOCOL.pitchDetailReal, toPitch.length, cities ? ` (${cities})` : ''),
      done: false
    });
  }

  const toFollow = leads.filter((l) => l.status === 'new' || l.status === 'contacted' || l.status === 'qualified');
  actions.push({
    id: 'whatsapp',
    title: PROTOCOL.whatsappTitle,
    detail: toFollow.length > 0 ? withCount(PROTOCOL.whatsappDetailReal, toFollow.length) : PROTOCOL.whatsappDetailEmpty,
    done: false
  });

  const visits = leads.filter((l) => l.status === 'visit');
  actions.push({
    id: 'visit',
    title: PROTOCOL.visitTitle,
    detail: visits.length > 0 ? withCount(PROTOCOL.visitDetailReal, visits.length) : PROTOCOL.visitDetailEmpty,
    done: false
  });

  return actions;
}

export function filterRadar(mandates: RadarMandate[], side: MarketSide, city: string | 'all'): RadarMandate[] {
  return mandates.filter((m) => {
    if (side !== 'all' && m.country !== side) return false;
    if (city !== 'all' && m.city.toLowerCase() !== city.toLowerCase()) return false;
    return true;
  });
}

export function grossCommission(price: number, ratePct: number): number {
  return price * (ratePct / 100);
}

export function traditionalNet(price: number, ratePct: number, keep = TRADITIONAL_AGENT_KEEP): number {
  return grossCommission(price, ratePct) * keep;
}

export function tivelaNet(price: number, ratePct: number, keep = TIVELA_AGENT_KEEP, cobrokerShare = 0): number {
  const afterPlatform = grossCommission(price, ratePct) * keep;
  return afterPlatform * (1 - cobrokerShare);
}

export function splitDelta(price: number, ratePct: number): { traditional: number; tivela: number; uplift: number } {
  const traditional = traditionalNet(price, ratePct);
  const tivela = tivelaNet(price, ratePct);
  return { traditional, tivela, uplift: tivela - traditional };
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

/** Script WhatsApp généré à partir d'un lead réel uniquement. */
export function buyerScript(match: BuyerMatch, lang: ScriptLang): string {
  const intent = match.intent[lang];
  if (lang === 'ar') {
    return `مرحباً، أنا وكيل مستقل على Tivela. أتابع طلبكم «${intent}» (درجة ${match.score}). هل نحدد موعداً؟`;
  }
  if (lang === 'en') {
    return `Hello, I am an independent Tivela agent. I am following your request "${intent}" (score ${match.score}). Shall we schedule a viewing?`;
  }
  return `Bonjour, je suis agent indépendant Tivela. Je suis votre demande « ${intent} » (score ${match.score}). Fixons-nous une visite ?`;
}

/**
 * WhatsApp : le script part sans numéro — aucun téléphone complet ne sort du
 * workspace tant que le contact n'est pas réellement déverrouillé.
 */
export function buyerWhatsappHref(match: BuyerMatch, lang: ScriptLang): string {
  return `https://wa.me/?text=${encodeURIComponent(buyerScript(match, lang))}`;
}

export function expectedMonthlyNet(closes: number, ticket: number, ratePct: number): number {
  return closes * tivelaNet(ticket, ratePct);
}

export { convertDesk };
