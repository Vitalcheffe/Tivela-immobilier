import { agencies } from '@/data/agencies';
import { MARKET_CITIES, getMarketZone, getZonesByCity } from '@/data/zones';
import {
  computeSmartEstimate,
  type EstimateCondition,
  type EstimatePropertyType,
  type SmartEstimateResult
} from '@/lib/smart-estimate';
import type { DashLocale } from './locale';
import { pick } from './locale';

export type SaleStrategy = 'fast' | 'optimal' | 'offmarket';
export type OwnerStep = 1 | 2 | 3 | 4;
export type PitchDecision = 'pending' | 'accepted' | 'declined';
export type FinanceBadge = 'cash' | 'mortgage' | 'mre' | 'golden';

export interface OwnerEstimateInput {
  city: string;
  zone: string;
  propertyType: EstimatePropertyType;
  surfaceSqm: number;
  condition: EstimateCondition;
  pool: boolean;
  garden: boolean;
  terrace: boolean;
}

export interface OwnerPitch {
  id: string;
  firm: string;
  initials: string;
  kind: 'agency' | 'agent';
  city: string;
  commissionPct: number;
  exclusivityMonths: number;
  marketingBudget: number;
  marketingCurrency: 'MAD' | 'AED';
  reels: number;
  metaAds: boolean;
  portals: string[];
  timeToSellDays: number;
  dealsClosed: number;
  avgClosingDays: number;
  verified: boolean;
  track: { fr: string; en: string; ar: string };
  plan: { fr: string; en: string; ar: string };
}

export interface BuyerSignal {
  id: string;
  initials: string;
  name: string;
  city: string;
  budget: number;
  currency: 'MAD' | 'AED';
  badges: FinanceBadge[];
  viewedAt: string;
  visitAt: string | null;
  phoneMasked: string;
}

export interface StrategyQuote {
  id: SaleStrategy;
  asking: number;
  horizonDays: number;
}

export const DEFAULT_ESTIMATE: OwnerEstimateInput = {
  city: 'casablanca',
  zone: 'bouskoura-golf',
  propertyType: 'villa',
  surfaceSqm: 420,
  condition: 'renovated',
  pool: true,
  garden: true,
  terrace: true
};

export const OWNER_CITIES = MARKET_CITIES.filter((c) =>
  ['casablanca', 'rabat', 'marrakech', 'tanger', 'dubai'].includes(c.slug)
);

export function zonesForOwnerCity(city: string) {
  return getZonesByCity(city);
}

export function runOwnerEstimate(input: OwnerEstimateInput): SmartEstimateResult {
  const zone = getMarketZone(input.city, input.zone) ?? getZonesByCity(input.city)[0];
  if (!zone) {
    throw new Error(`Unknown owner zone ${input.city}/${input.zone}`);
  }
  return computeSmartEstimate({
    city: zone.city,
    zone: zone.slug,
    propertyType: input.propertyType,
    surfaceSqm: input.surfaceSqm,
    condition: input.condition,
    amenities: { pool: input.pool, garden: input.garden, terrace: input.terrace }
  });
}

export function quoteStrategies(estimate: SmartEstimateResult): StrategyQuote[] {
  return [
    { id: 'fast', asking: estimate.low, horizonDays: 42 },
    { id: 'optimal', asking: estimate.mid, horizonDays: 78 },
    { id: 'offmarket', asking: estimate.high, horizonDays: 110 }
  ];
}

export function recommendedStrategy(estimate: SmartEstimateResult): SaleStrategy {
  if (estimate.deltaVsZonePct >= 8) return 'optimal';
  if (estimate.confidence === 'low') return 'fast';
  return 'optimal';
}

function agencyBySlug(slug: string) {
  return agencies.find((a) => a.slug === slug);
}

export const OWNER_PITCHES: OwnerPitch[] = [
  {
    id: 'P-CEDRES',
    firm: pick('fr', agencyBySlug('cedres-golf-bouskoura')!.name),
    initials: 'CG',
    kind: 'agency',
    city: 'Bouskoura',
    commissionPct: 2.0,
    exclusivityMonths: 6,
    marketingBudget: 48_000,
    marketingCurrency: 'MAD',
    reels: 4,
    metaAds: true,
    portals: ['Mubawab', 'Yakeey', 'Tivela Collection'],
    timeToSellDays: 51,
    dealsClosed: agencyBySlug('cedres-golf-bouskoura')?.activeMandates ?? 14,
    avgClosingDays: agencyBySlug('cedres-golf-bouskoura')?.avgClosingDays ?? 51,
    verified: true,
    track: {
      fr: '14 mandats actifs autour du golf, délai moyen 51 jours.',
      en: '14 live mandates around the golf, 51-day average close.',
      ar: '14 تفويضاً نشطاً حول الغولف، متوسط إغلاق 51 يوماً.'
    },
    plan: {
      fr: '4 Reels Higgsfield, Meta Ads familles Casa + MRE, syndication Mubawab / Yakeey.',
      en: '4 Higgsfield Reels, Meta Ads for Casa families + MRE, Mubawab / Yakeey syndication.',
      ar: '4 ريلز Higgsfield، إعلانات ميتا لعائلات الدار البيضاء والجالية، نشر على موباواب وياكي.'
    }
  },
  {
    id: 'P-ANFA',
    firm: pick('fr', agencyBySlug('maison-anfa-privee')!.name),
    initials: 'MA',
    kind: 'agency',
    city: 'Casablanca',
    commissionPct: 2.2,
    exclusivityMonths: 4,
    marketingBudget: 62_000,
    marketingCurrency: 'MAD',
    reels: 6,
    metaAds: true,
    portals: ['Tivela Collection', 'JamesEdition', 'Mubawab'],
    timeToSellDays: 42,
    dealsClosed: 18,
    avgClosingDays: 42,
    verified: true,
    track: {
      fr: 'Maison Anfa Privée — 18 mandats actifs, délai moyen 42 jours, Top Closer.',
      en: 'Maison Anfa Privée — 18 live mandates, 42-day average close, Top Closer.',
      ar: 'دار أنفا الخاصة — 18 تفويضاً نشطاً، متوسط 42 يوماً، الأكثر إغلاقاً.'
    },
    plan: {
      fr: 'Film éditorial, 6 Reels, Meta Ads Golfe + Europe, dossier off-market parallèle.',
      en: 'Editorial film, 6 Reels, Gulf + Europe Meta Ads, parallel off-market file.',
      ar: 'فيلم تحريري و6 ريلز وإعلانات الخليج وأوروبا وملف موازٍ خارج السوق.'
    }
  },
  {
    id: 'P-CALIF',
    firm: pick('fr', agencyBySlug('californie-private-desk')!.name),
    initials: 'CP',
    kind: 'agent',
    city: 'Californie',
    commissionPct: 2.4,
    exclusivityMonths: 3,
    marketingBudget: 22_000,
    marketingCurrency: 'MAD',
    reels: 2,
    metaAds: false,
    portals: ['Tivela Collection'],
    timeToSellDays: 64,
    dealsClosed: 9,
    avgClosingDays: 58,
    verified: true,
    track: {
      fr: 'Conseiller indépendant — un interlocuteur, 9 villas > 8 M MAD.',
      en: 'Independent advisor — one counterpart, 9 villas above 8M MAD.',
      ar: 'مستشار مستقل — محاور واحد، 9 فلل فوق 8 ملايين درهم.'
    },
    plan: {
      fr: 'Cercle family offices, 2 Reels, visites privées uniquement, reporting hebdo.',
      en: 'Family-office circle, 2 Reels, private viewings only, weekly reporting.',
      ar: 'دائرة مكاتب عائلية، ريلان، زيارات خاصة فقط، تقرير أسبوعي.'
    }
  },
  {
    id: 'P-PALM',
    firm: pick('fr', agencyBySlug('palm-signature-advisory')!.name),
    initials: 'PS',
    kind: 'agency',
    city: 'Dubai',
    commissionPct: 2.0,
    exclusivityMonths: 5,
    marketingBudget: 18_500,
    marketingCurrency: 'AED',
    reels: 5,
    metaAds: true,
    portals: ['Bayut', 'Property Finder', 'Tivela Collection'],
    timeToSellDays: 47,
    dealsClosed: 16,
    avgClosingDays: 47,
    verified: true,
    track: {
      fr: 'Desk Dubaï pour acquéreurs déjà en lecture Casa ↔ Palm.',
      en: 'Dubai desk for buyers already reading Casa ↔ Palm.',
      ar: 'مكتب دبي للمشترين الذين يقرأون الدار البيضاء والنخلة.'
    },
    plan: {
      fr: '5 Reels, Meta Ads GCC, Bayut + Property Finder, visio fuseau GST.',
      en: '5 Reels, GCC Meta Ads, Bayut + Property Finder, GST-timezone video calls.',
      ar: '5 ريلز وإعلانات الخليج وبيوت وبروبرتي فايندر ومكالمات بتوقيت الخليج.'
    }
  }
];

export function localizePitchFirm(pitch: OwnerPitch, locale: DashLocale): string {
  const match = agencies.find((a) => a.name.fr === pitch.firm || a.name.en === pitch.firm);
  return match ? match.name[locale] : pitch.firm;
}

export const BUYER_SIGNALS: BuyerSignal[] = [
  {
    id: 'B-01',
    initials: 'SL',
    name: 'Sofia L.',
    city: 'Paris',
    budget: 9_200_000,
    currency: 'MAD',
    badges: ['mre', 'mortgage'],
    viewedAt: '2026-12-28',
    visitAt: '2026-12-31T11:00:00',
    phoneMasked: '+33 6•• ••• •24'
  },
  {
    id: 'B-02',
    initials: 'YM',
    name: 'Youssef M.',
    city: 'Casablanca',
    budget: 8_600_000,
    currency: 'MAD',
    badges: ['mortgage'],
    viewedAt: '2026-12-27',
    visitAt: '2027-01-02T16:30:00',
    phoneMasked: '+212 6•• ••• •55'
  },
  {
    id: 'B-03',
    initials: 'JW',
    name: 'James W.',
    city: 'London',
    budget: 9_800_000,
    currency: 'MAD',
    badges: ['cash'],
    viewedAt: '2026-12-29',
    visitAt: null,
    phoneMasked: '+44 7••• ••••62'
  },
  {
    id: 'B-04',
    initials: 'NK',
    name: 'Nadia K.',
    city: 'Rabat',
    budget: 8_400_000,
    currency: 'MAD',
    badges: ['mre', 'cash'],
    viewedAt: '2026-12-26',
    visitAt: '2027-01-04T10:00:00',
    phoneMasked: '+212 6•• ••• •07'
  },
  {
    id: 'B-05',
    initials: 'FZ',
    name: 'Fatima Z.',
    city: 'Riyadh',
    budget: 10_100_000,
    currency: 'MAD',
    badges: ['cash', 'golden'],
    viewedAt: '2026-12-29',
    visitAt: null,
    phoneMasked: '+966 5• ••• ••40'
  }
];

export const VERIFIED_VIEWS = 47;

export const NOTARY_DOCS = ['titre', 'mandat', 'kyc', 'compromis', 'acte'] as const;
export type NotaryDocId = (typeof NOTARY_DOCS)[number];

export function mapApiPitch(raw: Record<string, unknown>, index: number): OwnerPitch | null {
  const id = typeof raw.id === 'string' ? raw.id : null;
  const commission = typeof raw.commission_pct === 'number' ? raw.commission_pct : typeof raw.commissionPct === 'number' ? raw.commissionPct : null;
  if (!id || commission == null) return null;
  const fallback = OWNER_PITCHES[index % OWNER_PITCHES.length];
  const days = typeof raw.exclusivity_days === 'number' ? raw.exclusivity_days : fallback.exclusivityMonths * 30;
  const message = typeof raw.pitch_message === 'string' ? raw.pitch_message : null;
  return {
    ...fallback,
    id,
    commissionPct: commission,
    exclusivityMonths: Math.max(1, Math.round(days / 30)),
    plan: message
      ? { fr: message, en: message, ar: message }
      : fallback.plan
  };
}
