/**
 * Annuaire vitrine des agences et conseillers partenaires Tivela.
 * Profils réalistes de démonstration — remplaçables depuis la table Supabase `agencies`
 * (slug, name, city, country, license_number, plan_tier, verified).
 * Aucun RC, ICE, numéro de licence officiel ou portrait n’est inventé.
 */

export type AgencyLocale = 'fr' | 'en' | 'ar';
export type Localized = Record<AgencyLocale, string>;

export type AgencyMarket = 'MA' | 'AE';
export type AgencyCity = 'casablanca' | 'rabat' | 'marrakech' | 'tanger' | 'dubai';
export type AgencyKind = 'agency' | 'independent';
export type AgencySpecialty = 'villas' | 'penthouses' | 'off_plan' | 'mre';
export type AgencyBadge = 'verified' | 'top_closer';
export type AgencyLanguage = 'fr' | 'en' | 'ar';
export type AgencyTier = 'starter' | 'pro' | 'enterprise';
export type ResponseFilter = 'under_1h' | 'under_4h' | 'same_day';
export type MandateFilter = 'any' | '5' | '10' | '15';

export interface AgencyTeamMember {
  initials: string;
  role: Localized;
}

export interface AgencyPortfolioItem {
  title: Localized;
  area: Localized;
  category: Localized;
  surface: string;
  image: string;
  collectionSlug?: string;
}

export interface AgencyProfile {
  slug: string;
  kind: AgencyKind;
  name: Localized;
  tagline: Localized;
  bio: Localized;
  city: AgencyCity;
  market: AgencyMarket;
  areas: Localized[];
  specialties: AgencySpecialty[];
  badges: AgencyBadge[];
  languages: AgencyLanguage[];
  responseHours: number;
  activeMandates: number;
  avgClosingDays: number;
  rating: number;
  reviewCount: number;
  licenseLabel: Localized;
  tier: AgencyTier;
  team: AgencyTeamMember[];
  portfolio: AgencyPortfolioItem[];
  coverImage: string;
  showcase: true;
}

export interface SellerZone {
  slug: string;
  city: AgencyCity;
  market: AgencyMarket;
  name: Localized;
  /** Prix indicatif au m² dans la devise du marché (MAD ou AED). */
  pricePerSqm: number;
  currency: 'MAD' | 'AED';
}

export const AGENCY_CITIES: { slug: AgencyCity; market: AgencyMarket; label: Localized }[] = [
  { slug: 'casablanca', market: 'MA', label: { fr: 'Casablanca / Bouskoura', en: 'Casablanca / Bouskoura', ar: 'الدار البيضاء / بوسكورة' } },
  { slug: 'rabat', market: 'MA', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' } },
  { slug: 'marrakech', market: 'MA', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' } },
  { slug: 'tanger', market: 'MA', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' } },
  { slug: 'dubai', market: 'AE', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' } }
];

export const SPECIALTY_LABELS: Record<AgencySpecialty, Localized> = {
  villas: { fr: 'Villas', en: 'Villas', ar: 'فلل' },
  penthouses: { fr: 'Penthouses', en: 'Penthouses', ar: 'بنتهاوس' },
  off_plan: { fr: 'Off-Plan', en: 'Off-plan', ar: 'على الخارطة' },
  mre: { fr: 'Conseil MRE', en: 'MRE advisory', ar: 'مواكبة مغاربة العالم' }
};

export const BADGE_LABELS: Record<AgencyBadge, Localized> = {
  verified: { fr: 'Vérifié Tivela', en: 'Tivela Verified', ar: 'موثّق من تيڤيلا' },
  top_closer: { fr: 'Top Closer', en: 'Top Closer', ar: 'الأكثر إغلاقاً' }
};

export const TIER_LABELS: Record<AgencyTier, Localized> = {
  starter: { fr: 'Partenaire', en: 'Partner', ar: 'شريك' },
  pro: { fr: 'Maison Pro', en: 'Pro house', ar: 'دار محترفة' },
  enterprise: { fr: 'Maison Signature', en: 'Signature house', ar: 'دار التوقيع' }
};

export const LANGUAGE_LABELS: Record<AgencyLanguage, string> = {
  fr: 'FR',
  en: 'EN',
  ar: 'AR'
};

const SHOWCASE_LICENSE: Localized = {
  fr: 'Dossier partenaire vérifié Tivela — licence professionnelle contrôlée avant publication',
  en: 'Tivela verified partner file — professional licence checked before publication',
  ar: 'ملف شريك موثّق لدى تيڤيلا — تُراجع الرخصة المهنية قبل النشر'
};

export const agencies: AgencyProfile[] = [];

export const SELLER_ZONES: SellerZone[] = [];

export type SellerPropertyType = 'villa' | 'apartment' | 'penthouse' | 'land' | 'riad';
export type SellerAmenity = 'pool' | 'garden' | 'view' | 'renovated';
export type SaleMode = 'three_offers' | 'off_market';

export interface SellerEstimateInput {
  type: SellerPropertyType;
  zoneSlug: string;
  surface: number;
  rooms: number;
  amenities: SellerAmenity[];
}

export interface SellerEstimate {
  low: number;
  high: number;
  mid: number;
  currency: 'MAD' | 'AED';
  zone: SellerZone;
}

const TYPE_FACTOR: Record<SellerPropertyType, number> = {
  villa: 1.08,
  apartment: 1,
  penthouse: 1.18,
  land: 0.62,
  riad: 1.04
};

const AMENITY_FACTOR: Record<SellerAmenity, number> = {
  pool: 1.06,
  garden: 1.04,
  view: 1.07,
  renovated: 1.05
};

export function asAgencyLocale(locale: string): AgencyLocale {
  if (locale === 'en' || locale === 'ar') return locale;
  return 'fr';
}

export function loc(locale: string, value: Localized): string {
  return value[asAgencyLocale(locale)];
}

export function cityLabel(city: AgencyCity, locale: string): string {
  const found = AGENCY_CITIES.find((c) => c.slug === city);
  return found ? loc(locale, found.label) : city;
}

export function getAgencyBySlug(slug: string): AgencyProfile | undefined {
  return agencies.find((a) => a.slug === slug);
}

export function agencyInitials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '');
  return letters.join('') || 'TV';
}

export function responseBucket(hours: number): ResponseFilter {
  if (hours <= 1) return 'under_1h';
  if (hours <= 4) return 'under_4h';
  return 'same_day';
}

export interface AgencyFilters {
  query: string;
  market: 'all' | AgencyMarket;
  city: 'all' | AgencyCity;
  specialty: 'all' | AgencySpecialty;
  badge: 'all' | AgencyBadge;
  language: 'all' | AgencyLanguage;
  response: 'all' | ResponseFilter;
  mandates: MandateFilter;
}

export const EMPTY_FILTERS: AgencyFilters = {
  query: '',
  market: 'all',
  city: 'all',
  specialty: 'all',
  badge: 'all',
  language: 'all',
  response: 'all',
  mandates: 'any'
};

export function filterAgencies(list: AgencyProfile[], filters: AgencyFilters, locale: string): AgencyProfile[] {
  const q = filters.query.trim().toLowerCase();
  return list.filter((agency) => {
    if (filters.market !== 'all' && agency.market !== filters.market) return false;
    if (filters.city !== 'all' && agency.city !== filters.city) return false;
    if (filters.specialty !== 'all' && !agency.specialties.includes(filters.specialty)) return false;
    if (filters.badge !== 'all' && !agency.badges.includes(filters.badge)) return false;
    if (filters.language !== 'all' && !agency.languages.includes(filters.language)) return false;
    if (filters.response !== 'all' && responseBucket(agency.responseHours) !== filters.response) return false;
    if (filters.mandates === '5' && agency.activeMandates < 5) return false;
    if (filters.mandates === '10' && agency.activeMandates < 10) return false;
    if (filters.mandates === '15' && agency.activeMandates < 15) return false;
    if (!q) return true;
    const hay = [
      loc(locale, agency.name),
      loc(locale, agency.tagline),
      cityLabel(agency.city, locale),
      ...agency.areas.map((a) => loc(locale, a)),
      ...agency.specialties.map((s) => loc(locale, SPECIALTY_LABELS[s]))
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function estimateSellerRange(input: SellerEstimateInput): SellerEstimate | null {
  const zone = SELLER_ZONES.find((z) => z.slug === input.zoneSlug);
  if (!zone || input.surface <= 0) return null;
  const amenity = input.amenities.reduce((acc, key) => acc * AMENITY_FACTOR[key], 1);
  const roomsFactor = input.rooms >= 6 ? 1.04 : input.rooms <= 2 ? 0.97 : 1;
  const mid = Math.round(zone.pricePerSqm * input.surface * TYPE_FACTOR[input.type] * amenity * roomsFactor);
  const spread = input.type === 'land' ? 0.16 : 0.11;
  return {
    low: Math.round(mid * (1 - spread)),
    high: Math.round(mid * (1 + spread)),
    mid,
    currency: zone.currency,
    zone
  };
}

export function formatMoney(value: number, currency: 'MAD' | 'AED', locale: string): string {
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return new Intl.NumberFormat(tag, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(value);
}

export function zonesForCity(city: AgencyCity): SellerZone[] {
  return SELLER_ZONES.filter((z) => z.city === city);
}
