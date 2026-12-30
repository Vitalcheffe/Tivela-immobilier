import { convertDesk, type DeskCurrency } from './money';

export type AgencyStage = 'lead' | 'pitched' | 'visit' | 'offer' | 'closing';
export type AgencyMarket = 'all' | 'MA' | 'AE';
export type SeatRole = 'owner' | 'manager' | 'agent' | 'assistant';
export type PitchState = 'idle' | 'sending' | 'sent' | 'demo' | 'error' | 'exists';

export const STAGE_ORDER: AgencyStage[] = ['lead', 'pitched', 'visit', 'offer', 'closing'];

/** Stage probabilities used in Weighted Pipeline Volume. Documented on every KPI card. */
export const STAGE_PROBABILITY: Record<AgencyStage, number> = {
  lead: 0.12,
  pitched: 0.22,
  visit: 0.4,
  offer: 0.7,
  closing: 0.92
};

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
  zone: string;
  city: string;
  country: 'MA' | 'AE';
  price: number;
  currency: 'MAD' | 'AED';
  commissionRate: number;
  assignedId: string;
  mandateLocked: boolean;
  buyerName: string;
  buyerMasked: string;
  buyerPhone: string;
  sellerName: string;
  sellerMasked: string;
  sellerPhone: string;
  firstResponseHours: number;
  waitingHours: number;
  nextAction: Localized;
  listingId?: string;
}

export interface AgencySeat {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: SeatRole;
  market: 'MA' | 'AE' | 'both';
  active: boolean;
}

export interface OpenMandate {
  id: string;
  listingId: string;
  sellerId: string;
  title: Localized;
  zone: string;
  city: string;
  country: 'MA' | 'AE';
  price: number;
  currency: 'MAD' | 'AED';
  surface: number;
  bedrooms: number;
  estimateLow: number;
  estimateMid: number;
  estimateHigh: number;
  verified: boolean;
  waitingHours: number;
  pitchesIn: number;
  sellerMasked: string;
}

export interface SubmittedPitch {
  listingId: string;
  commissionPct: number;
  exclusivityDays: number;
  marketing: string;
  at: string;
  mode: 'api' | 'demo';
}

export const DEMO_SEATS: AgencySeat[] = [
  { id: 'T-01', name: 'Yasmine El Fassi', initials: 'YE', email: 'yasmine@atlas-demo.tivela', role: 'owner', market: 'both', active: true },
  { id: 'T-02', name: 'Karim Benali', initials: 'KB', email: 'karim@atlas-demo.tivela', role: 'manager', market: 'MA', active: true },
  { id: 'T-03', name: 'Sara Mansouri', initials: 'SM', email: 'sara@atlas-demo.tivela', role: 'agent', market: 'MA', active: true },
  { id: 'T-04', name: 'Omar Haddad', initials: 'OH', email: 'omar@atlas-demo.tivela', role: 'agent', market: 'AE', active: true }
];

export const DEMO_MAX_SEATS = 5;

export const DEMO_DEALS: AgencyDeal[] = [
  {
    id: 'AG-CAS-1842',
    stage: 'lead',
    title: { fr: 'Villa Bouskoura Golf', en: 'Bouskoura Golf villa', ar: 'فيلا بوسكورة غولف' },
    zone: 'Bouskoura',
    city: 'Casablanca',
    country: 'MA',
    price: 8_900_000,
    currency: 'MAD',
    commissionRate: 0.025,
    assignedId: 'T-03',
    mandateLocked: false,
    buyerName: 'Amine R.',
    buyerMasked: '+212 6•• ••• •41',
    buyerPhone: '+212661204841',
    sellerName: 'Leïla B.',
    sellerMasked: '+212 6•• ••• •18',
    sellerPhone: '+212662118418',
    firstResponseHours: 1.4,
    waitingHours: 3.2,
    nextAction: { fr: 'Qualifier le budget sous 4 h', en: 'Qualify budget within 4 h', ar: 'تأهيل الميزانية خلال 4 ساعات' }
  },
  {
    id: 'AG-CAS-1901',
    stage: 'lead',
    title: { fr: 'Penthouse Anfa Céleste', en: 'Anfa Céleste penthouse', ar: 'بنتهاوس أنفا سيليست' },
    zone: 'Anfa',
    city: 'Casablanca',
    country: 'MA',
    price: 12_500_000,
    currency: 'MAD',
    commissionRate: 0.02,
    assignedId: 'T-02',
    mandateLocked: true,
    buyerName: 'Nadia K.',
    buyerMasked: '+212 6•• ••• •07',
    buyerPhone: '+212670441207',
    sellerName: 'Atlas Horizon',
    sellerMasked: '+212 5•• ••• •90',
    sellerPhone: '+212522480190',
    firstResponseHours: 2.1,
    waitingHours: 6.5,
    nextAction: { fr: 'Envoyer le dossier off-market', en: 'Send the off-market file', ar: 'إرسال الملف خارج السوق' }
  },
  {
    id: 'AG-DXB-4219',
    stage: 'pitched',
    title: { fr: '3 ch. terrasse — Dubai Hills', en: '3 bed terrace — Dubai Hills', ar: 'ثلاث غرف مع تراس — دبي هيلز' },
    zone: 'Dubai Hills',
    city: 'Dubai',
    country: 'AE',
    price: 2_450_000,
    currency: 'AED',
    commissionRate: 0.02,
    assignedId: 'T-04',
    mandateLocked: true,
    buyerName: 'James W.',
    buyerMasked: '+971 5• ••• ••62',
    buyerPhone: '+971504412262',
    sellerName: 'Emerald Desert',
    sellerMasked: '+971 4• ••• ••11',
    sellerPhone: '+97143992211',
    firstResponseHours: 0.8,
    waitingHours: 18,
    nextAction: { fr: 'Relancer la preuve de fonds', en: 'Chase proof of funds', ar: 'متابعة إثبات الأموال' }
  },
  {
    id: 'AG-RAK-1104',
    stage: 'pitched',
    title: { fr: 'Villa Al Marjan', en: 'Al Marjan villa', ar: 'فيلا المرجان' },
    zone: 'Al Marjan',
    city: 'Ras Al Khaimah',
    country: 'AE',
    price: 3_150_000,
    currency: 'AED',
    commissionRate: 0.02,
    assignedId: 'T-04',
    mandateLocked: false,
    buyerName: 'Sofia M.',
    buyerMasked: '+971 5• ••• ••19',
    buyerPhone: '+971509118819',
    sellerName: 'Noura A.',
    sellerMasked: '+971 5• ••• ••44',
    sellerPhone: '+971505220144',
    firstResponseHours: 3.6,
    waitingHours: 9,
    nextAction: { fr: 'Verrouiller le mandat avant visite', en: 'Lock the mandate before viewing', ar: 'تثبيت الوكالة قبل الزيارة' }
  },
  {
    id: 'AG-CAS-1888',
    stage: 'visit',
    title: { fr: 'Villa contemporaine Californie', en: 'Contemporary villa Californie', ar: 'فيلا معاصرة كاليفورنيا' },
    zone: 'Californie',
    city: 'Casablanca',
    country: 'MA',
    price: 15_200_000,
    currency: 'MAD',
    commissionRate: 0.02,
    assignedId: 'T-02',
    mandateLocked: true,
    buyerName: 'Sofia L.',
    buyerMasked: '+33 6•• ••• •24',
    buyerPhone: '+33618442224',
    sellerName: 'Mehdi A.',
    sellerMasked: '+212 6•• ••• •89',
    sellerPhone: '+212661330889',
    firstResponseHours: 1.1,
    waitingHours: 4,
    nextAction: { fr: 'Confirmer la visite 11:00', en: 'Confirm the 11:00 viewing', ar: 'تأكيد زيارة 11:00' }
  },
  {
    id: 'AG-RAK-2108',
    stage: 'visit',
    title: { fr: 'Appartement Marina Rabat', en: 'Rabat marina apartment', ar: 'شقة مارينا الرباط' },
    zone: 'Agdal',
    city: 'Rabat',
    country: 'MA',
    price: 3_450_000,
    currency: 'MAD',
    commissionRate: 0.025,
    assignedId: 'T-03',
    mandateLocked: true,
    buyerName: 'Hicham D.',
    buyerMasked: '+212 6•• ••• •62',
    buyerPhone: '+212661540262',
    sellerName: 'Inès C.',
    sellerMasked: '+212 6•• ••• •12',
    sellerPhone: '+212662901512',
    firstResponseHours: 2.4,
    waitingHours: 11,
    nextAction: { fr: 'Compte-rendu visite sous 2 h', en: 'Viewing report within 2 h', ar: 'تقرير الزيارة خلال ساعتين' }
  },
  {
    id: 'AG-DXB-4301',
    stage: 'offer',
    title: { fr: 'Villa Palm Jumeirah frond', en: 'Palm Jumeirah frond villa', ar: 'فيلا نخلة جميرا' },
    zone: 'Palm Jumeirah',
    city: 'Dubai',
    country: 'AE',
    price: 18_400_000,
    currency: 'AED',
    commissionRate: 0.02,
    assignedId: 'T-04',
    mandateLocked: true,
    buyerName: 'Fatima Z.',
    buyerMasked: '+966 5• ••• ••40',
    buyerPhone: '+966501187740',
    sellerName: 'Crescent Waterfront',
    sellerMasked: '+971 4• ••• ••08',
    sellerPhone: '+97144557708',
    firstResponseHours: 0.6,
    waitingHours: 22,
    nextAction: { fr: 'Arbitrer la contre-offre', en: 'Arbitrate the counter-offer', ar: 'البت في العرض المقابل' }
  },
  {
    id: 'AG-CAS-2011',
    stage: 'closing',
    title: { fr: 'Villa patio Californie', en: 'Patio villa Californie', ar: 'فيلا بفناء كاليفورنيا' },
    zone: 'Californie',
    city: 'Casablanca',
    country: 'MA',
    price: 11_800_000,
    currency: 'MAD',
    commissionRate: 0.025,
    assignedId: 'T-03',
    mandateLocked: true,
    buyerName: 'Hicham D.',
    buyerMasked: '+212 6•• ••• •62',
    buyerPhone: '+212661540262',
    sellerName: 'Inès C.',
    sellerMasked: '+212 6•• ••• •12',
    sellerPhone: '+212662901512',
    firstResponseHours: 1.8,
    waitingHours: 36,
    nextAction: { fr: 'Relire le compromis notaire', en: 'Review the notary compromis', ar: 'مراجعة وعد البيع لدى الموثق' }
  }
];

export const OPEN_MANDATES: OpenMandate[] = [
  {
    id: 'M-BSK-01',
    listingId: 'M-BSK-01',
    sellerId: 'seller-bsk-01',
    title: { fr: 'Villa Bouskoura Golf — 5 ch.', en: 'Bouskoura Golf villa — 5 bed', ar: 'فيلا بوسكورة غولف — 5 غرف' },
    zone: 'Bouskoura',
    city: 'Casablanca',
    country: 'MA',
    price: 8_900_000,
    currency: 'MAD',
    surface: 420,
    bedrooms: 5,
    estimateLow: 8_200_000,
    estimateMid: 8_750_000,
    estimateHigh: 9_400_000,
    verified: true,
    waitingHours: 5.5,
    pitchesIn: 2,
    sellerMasked: '+212 6•• ••• •18'
  },
  {
    id: 'M-RAK-07',
    listingId: 'M-RAK-07',
    sellerId: 'seller-rak-07',
    title: { fr: 'Riad Palmeraie — patio', en: 'Palmeraie riad — patio', ar: 'رياض النخيل — فناء' },
    zone: 'Palmeraie',
    city: 'Marrakech',
    country: 'MA',
    price: 6_200_000,
    currency: 'MAD',
    surface: 310,
    bedrooms: 4,
    estimateLow: 5_700_000,
    estimateMid: 6_150_000,
    estimateHigh: 6_650_000,
    verified: true,
    waitingHours: 2.1,
    pitchesIn: 1,
    sellerMasked: '+212 6•• ••• •55'
  },
  {
    id: 'M-TNG-03',
    listingId: 'M-TNG-03',
    sellerId: 'seller-tng-03',
    title: { fr: 'Villa Malabata vue détroit', en: 'Malabata villa strait view', ar: 'فيلا مالاباطا إطلالة المضيق' },
    zone: 'Malabata',
    city: 'Tanger',
    country: 'MA',
    price: 7_400_000,
    currency: 'MAD',
    surface: 280,
    bedrooms: 4,
    estimateLow: 6_900_000,
    estimateMid: 7_350_000,
    estimateHigh: 7_900_000,
    verified: true,
    waitingHours: 8.4,
    pitchesIn: 3,
    sellerMasked: '+212 6•• ••• •90'
  },
  {
    id: 'M-DXB-22',
    listingId: 'M-DXB-22',
    sellerId: 'seller-dxb-22',
    title: { fr: '3 ch. Dubai Hills Park', en: '3 bed Dubai Hills Park', ar: 'ثلاث غرف دبي هيلز بارك' },
    zone: 'Dubai Hills',
    city: 'Dubai',
    country: 'AE',
    price: 2_850_000,
    currency: 'AED',
    surface: 168,
    bedrooms: 3,
    estimateLow: 2_620_000,
    estimateMid: 2_810_000,
    estimateHigh: 3_040_000,
    verified: true,
    waitingHours: 3.8,
    pitchesIn: 4,
    sellerMasked: '+971 5• ••• ••73'
  },
  {
    id: 'M-AUH-04',
    listingId: 'M-AUH-04',
    sellerId: 'seller-auh-04',
    title: { fr: 'Villa Saadiyat Grove', en: 'Saadiyat Grove villa', ar: 'فيلا السعديات غروف' },
    zone: 'Saadiyat',
    city: 'Abu Dhabi',
    country: 'AE',
    price: 9_200_000,
    currency: 'AED',
    surface: 510,
    bedrooms: 5,
    estimateLow: 8_600_000,
    estimateMid: 9_150_000,
    estimateHigh: 9_800_000,
    verified: false,
    waitingHours: 14,
    pitchesIn: 1,
    sellerMasked: '+971 5• ••• ••28'
  }
];

export const HISTORIC_PITCHED = 18;
export const HISTORIC_WON = 7;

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
    const price = convertDesk(deal.price, deal.currency, display);
    return sum + price * STAGE_PROBABILITY[deal.stage] * deal.commissionRate;
  }, 0);
}

export function pipelineGross(deals: AgencyDeal[], display: DeskCurrency): number {
  return deals.reduce((sum, deal) => sum + convertDesk(deal.price, deal.currency, display), 0);
}

export function avgResponseSla(deals: AgencyDeal[]): number {
  if (!deals.length) return 0;
  return deals.reduce((sum, d) => sum + d.firstResponseHours, 0) / deals.length;
}

export function slaBreaches(deals: AgencyDeal[]): AgencyDeal[] {
  return deals.filter((d) => d.waitingHours > STAGE_SLA_HOURS[d.stage]);
}

export function mandatesWonVsPitched(won: number, pitched: number): { won: number; pitched: number; rate: number } {
  return { won, pitched, rate: pitched === 0 ? 0 : won / pitched };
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
): { kind: 'mandates' | 'sla' | 'visit' | 'closing'; count: number; dealId?: string } {
  const waiting = waitingVerifiedMandates(mandates, pitchedIds);
  if (waiting.length) return { kind: 'mandates', count: waiting.length };
  const breaches = slaBreaches(deals);
  if (breaches.length) return { kind: 'sla', count: breaches.length, dealId: breaches[0]?.id };
  const visits = deals.filter((d) => d.stage === 'visit');
  if (visits.length) return { kind: 'visit', count: visits.length, dealId: visits[0]?.id };
  const closing = deals.filter((d) => d.stage === 'closing');
  return { kind: 'closing', count: closing.length, dealId: closing[0]?.id };
}

export function whatsappDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function agencyWhatsappHref(deal: AgencyDeal, locale: string, unlocked: boolean): string {
  const title = deal.title[locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr'];
  const text =
    locale === 'ar'
      ? `مرحباً، أتابع ملف ${title} (${deal.id}) عبر Tivela. هل يمكن تأكيد الخطوة التالية؟`
      : locale === 'en'
        ? `Hello, I am following ${title} (${deal.id}) on Tivela. Can we confirm the next step?`
        : `Bonjour, je suis le dossier ${title} (${deal.id}) sur Tivela. Pouvons-nous confirmer la prochaine étape ?`;
  if (!unlocked) return `https://wa.me/?text=${encodeURIComponent(text)}`;
  return `https://wa.me/${whatsappDigits(deal.buyerPhone)}?text=${encodeURIComponent(text)}`;
}

export function remapDealsToSeats(deals: AgencyDeal[], seats: AgencySeat[]): AgencyDeal[] {
  const ids = new Set(seats.map((s) => s.id));
  if (deals.every((d) => ids.has(d.assignedId))) return deals;
  const pool = seats.filter((s) => s.active);
  if (!pool.length) return deals;
  return deals.map((deal, index) => ({
    ...deal,
    assignedId: pool[index % pool.length].id
  }));
}

export function mapApiSeats(payload: unknown): { seats: AgencySeat[]; maxSeats: number } | null {
  if (!payload || typeof payload !== 'object') return null;
  const body = payload as {
    seats?: Array<Record<string, unknown>>;
    members?: Array<Record<string, unknown>>;
    agency?: { max_seats?: number };
    max_seats?: number;
  };
  const rows = Array.isArray(body.seats) ? body.seats : Array.isArray(body.members) ? body.members : null;
  if (!rows?.length) return null;
  const seats: AgencySeat[] = rows.map((row, i) => {
    const email = String(row.email ?? `seat-${i}@tivela`);
    const name = String(row.name ?? row.full_name ?? email.split('@')[0] ?? 'Seat');
    const initials = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    const roleRaw = String(row.seat_role ?? row.role ?? 'agent');
    const role: SeatRole = roleRaw === 'owner' || roleRaw === 'manager' || roleRaw === 'assistant' ? roleRaw : 'agent';
    return {
      id: String(row.id ?? `S-${i}`),
      name,
      initials: initials || 'TV',
      email,
      role,
      market: 'both',
      active: row.status ? row.status === 'active' || row.status === 'invited' : row.active !== false
    };
  });
  const maxSeats = Number(body.agency?.max_seats ?? body.max_seats ?? DEMO_MAX_SEATS) || DEMO_MAX_SEATS;
  return { seats, maxSeats };
}
