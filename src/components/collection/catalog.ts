import type { MarketZone, CurrencyCode, Property, RateTable } from '@/lib/types';
import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import { listingIntentOf, pricePerSqm } from '@/lib/property';
import type { CollectionLocale } from './copy';

export type HubId = 'all' | 'ma' | 'ae';
export type IntentTab = 'buy' | 'offplan' | 'yield';
export type TypeChip = 'villa' | 'penthouse' | 'apartment' | 'terrain';
export type SortKey = 'gap' | 'yield' | 'price_asc' | 'price_desc' | 'surface';
export type ViewMode = 'grid' | 'split';
export type MarketCode = 'MA' | 'AE';

export interface ZoneRef {
  slug: string;
  city: string;
  country: MarketCode;
  name: Record<CollectionLocale, string>;
  cityLabel: Record<CollectionLocale, string>;
  medianPricePerSqm: number;
  currency: 'MAD' | 'AED';
  grossYieldPct: number;
  lat: number;
  lng: number;
}

export interface Valuation {
  comparable: boolean;
  listingPsm: number;
  zoneMedian: number | null;
  gapPct: number | null;
  zoneName: string | null;
  currency: CurrencyCode;
}

export interface SearchHit {
  kind: 'city' | 'hood' | 'listing';
  id: string;
  label: string;
  hint: string;
  city?: string;
  hood?: string;
  slug?: string;
}

export interface CollectionFilters {
  intent: IntentTab;
  q: string;
  city: string;
  hood: string;
  hub: HubId;
  types: TypeChip[];
  beds: number;
  minPrice: number;
  maxPrice: number;
  goldenVisa: boolean;
  verified: boolean;
  sort: SortKey;
  view: ViewMode;
}

export const DEFAULT_FILTERS: CollectionFilters = {
  intent: 'buy',
  q: '',
  city: '',
  hood: '',
  hub: 'all',
  types: [],
  beds: 0,
  minPrice: 0,
  maxPrice: 0,
  goldenVisa: false,
  verified: false,
  sort: 'gap',
  view: 'grid'
};

const MA_CITIES = new Set([
  'casablanca',
  'rabat',
  'marrakech',
  'tanger',
  'agadir',
  'mohammedia',
  'el-jadida',
  'fes',
  'kenitra',
  'meknes',
  'oujda'
]);

const CITY_ALIASES: Record<string, string[]> = {
  casablanca: ['casablanca', 'casa', 'الدار البيضاء', 'bouskoura', 'بوسكورة', 'anfa', 'انفا', 'أنفا'],
  rabat: ['rabat', 'الرباط', 'souissi', 'السويسي'],
  marrakech: ['marrakech', 'marrakesh', 'مراكش'],
  tanger: ['tanger', 'tangier', 'طنجة'],
  agadir: ['agadir', 'أكادير', 'اكادير'],
  dubai: ['dubai', 'dubaï', 'دبي'],
  'abu-dhabi': ['abu dhabi', 'abu-dhabi', 'abou dabi', 'أبوظبي', 'ابوظبي', 'saadiyat', 'yas', 'al reem', 'السعديات', 'ياس', 'الريم'],
  'ras-al-khaimah': ['ras al khaimah', 'rak', 'رأس الخيمة', 'راس الخيمة', 'al marjan', 'المرجان'],
  sharjah: ['sharjah', 'charjah', 'الشارقة', 'aljada', 'maryam']
};

const FEATURED_CITIES: { slug: string; country: MarketCode; label: Record<CollectionLocale, string> }[] = [
  { slug: 'casablanca', country: 'MA', label: { fr: 'Casablanca / Bouskoura', en: 'Casablanca / Bouskoura', ar: 'الدار البيضاء / بوسكورة' } },
  { slug: 'marrakech', country: 'MA', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' } },
  { slug: 'rabat', country: 'MA', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' } },
  { slug: 'tanger', country: 'MA', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' } },
  { slug: 'agadir', country: 'MA', label: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' } },
  { slug: 'dubai', country: 'AE', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' } },
  { slug: 'abu-dhabi', country: 'AE', label: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' } },
  { slug: 'ras-al-khaimah', country: 'AE', label: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' } },
  { slug: 'sharjah', country: 'AE', label: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' } }
];

/**
 * Zones de marché — référentiel en base (`market_zones`, agrégats anonymisés
 * sourcés BAM–ANCFCC / DLD). Aucune médiane n'est codée en dur : la page
 * collection passe `getMarketZones()` par props via `dbZonesToRefs`, et le
 * registre ci-dessous n'expose que ces lignes réelles.
 */
const ZONE_REGISTRY: ZoneRef[] = [];
const ZONE_BY_SLUG = new Map<string, ZoneRef>();
const VERIFIED_REGISTRY = new Set<string>();

/** Mapper pur : lignes `market_zones` Supabase → refs éditoriales du catalogue. */
export function dbZonesToRefs(rows: MarketZone[]): ZoneRef[] {
  return rows.map((zone) => ({
    slug: zone.slug,
    city: zone.city,
    country: (zone.country === 'AE' ? 'AE' : 'MA') as MarketCode,
    name: { fr: zone.name_fr, en: zone.name_en, ar: zone.name_ar },
    cityLabel: {
      fr: zone.city_label_fr ?? zone.city,
      en: zone.city_label_en ?? zone.city,
      ar: zone.city_label_ar ?? zone.city
    },
    medianPricePerSqm: zone.median_price_per_sqm,
    currency: (zone.currency === 'AED' ? 'AED' : 'MAD') as 'MAD' | 'AED',
    grossYieldPct: zone.gross_yield_pct ?? 0,
    lat: zone.lat,
    lng: zone.lng
  }));
}

/** Enregistre les zones réelles passées par la page (idempotent). */
export function registerCatalogZones(zones: ZoneRef[]): void {
  ZONE_REGISTRY.length = 0;
  ZONE_REGISTRY.push(...zones);
  ZONE_BY_SLUG.clear();
  for (const zone of zones) ZONE_BY_SLUG.set(zone.slug, zone);
}

/** Slugs de collection mandatés par des agences réelles vérifiées (via la page). */
export function registerVerifiedSlugs(slugs: string[]): void {
  VERIFIED_REGISTRY.clear();
  for (const slug of slugs) VERIFIED_REGISTRY.add(slug);
}

export function getZones(): ZoneRef[] {
  return ZONE_REGISTRY;
}

export function countryOfCity(city: string): MarketCode {
  return MA_CITIES.has(city) ? 'MA' : 'AE';
}

const CITY_GPS: Record<string, [number, number]> = {
  casablanca: [33.5731, -7.5898],
  bouskoura: [33.4489, -7.6497],
  anfa: [33.5883, -7.6542],
  marrakech: [31.6295, -7.9811],
  rabat: [34.0209, -6.8416],
  tanger: [35.7595, -5.834],
  agadir: [30.4278, -9.5981],
  dubai: [25.2048, 55.2708],
  'abu-dhabi': [24.4539, 54.3773],
  'ras-al-khaimah': [25.7895, 55.9432],
  sharjah: [25.3463, 55.4209]
};

function isValidCoord(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);
}

export function coordsOf(property: Property): [number, number] {
  if (isValidCoord(property.lat, property.lng)) return [property.lat, property.lng];
  const zone = zoneOf(property);
  if (zone && isValidCoord(zone.lat, zone.lng)) return [zone.lat, zone.lng];
  return CITY_GPS[property.city] ?? CITY_GPS[property.neighborhood_slug] ?? CITY_GPS.casablanca;
}

export function zoneOf(property: Property): ZoneRef | undefined {
  return ZONE_BY_SLUG.get(property.neighborhood_slug);
}

export function listingTypeOf(property: Property): TypeChip {
  if (property.category === 'villa') return 'villa';
  if (property.category === 'penthouse') return 'penthouse';
  if (property.category === 'terrain') return 'terrain';
  return 'apartment';
}

export function isVerifiedListing(slug: string): boolean {
  return VERIFIED_REGISTRY.has(slug);
}

export function cityLabelOf(city: string, locale: CollectionLocale): string {
  return FEATURED_CITIES.find((c) => c.slug === city)?.label[locale] ?? zoneCityLabel(city, locale) ?? city;
}

function zoneCityLabel(city: string, locale: CollectionLocale): string | undefined {
  return getZones().find((z) => z.city === city)?.cityLabel[locale];
}

export function hoodLabelOf(property: Property, locale: CollectionLocale): string {
  return zoneOf(property)?.name[locale] ?? property.neighborhood_slug;
}

export function titleOf(property: Property, locale: CollectionLocale): string {
  if (locale === 'ar') return property.title_ar;
  if (locale === 'en') return property.title_en;
  return property.title_fr;
}

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, '')
    .trim();
}

export function priceIn(property: Property, to: CurrencyCode, rates: RateTable = FALLBACK_RATES): number {
  return convert(property.base_price, property.currency, to, rates);
}

export function qualifiesGoldenVisa(property: Property, rates: RateTable = FALLBACK_RATES): boolean {
  if (listingIntentOf(property) === 'rent') return false;
  if (countryOfCity(property.city) !== 'AE') return false;
  return priceIn(property, 'AED', rates) >= 2_000_000;
}

export function netYieldOf(property: Property): number {
  const haircut = countryOfCity(property.city) === 'MA' ? 0.9 : 0.7;
  return Math.max(0, Math.round((property.estimated_yield - haircut) * 10) / 10);
}

export function valuationOf(
  property: Property,
  locale: CollectionLocale,
  rates: RateTable = FALLBACK_RATES
): Valuation {
  const zone = zoneOf(property);
  const listingPsmNative = pricePerSqm(property);
  if (listingIntentOf(property) === 'rent') {
    return {
      comparable: false,
      listingPsm: listingPsmNative,
      zoneMedian: zone?.medianPricePerSqm ?? null,
      gapPct: null,
      zoneName: zone?.name[locale] ?? null,
      currency: property.currency
    };
  }
  if (property.category === 'terrain') {
    return {
      comparable: false,
      listingPsm: listingPsmNative,
      zoneMedian: zone?.medianPricePerSqm ?? null,
      gapPct: null,
      zoneName: zone?.name[locale] ?? null,
      currency: property.currency
    };
  }
  if (!zone) {
    return {
      comparable: false,
      listingPsm: listingPsmNative,
      zoneMedian: null,
      gapPct: null,
      zoneName: null,
      currency: property.currency
    };
  }
  const listingPsm = convert(listingPsmNative, property.currency, zone.currency, rates);
  const gapPct = ((listingPsm - zone.medianPricePerSqm) / zone.medianPricePerSqm) * 100;
  return {
    comparable: true,
    listingPsm,
    zoneMedian: zone.medianPricePerSqm,
    gapPct,
    zoneName: zone.name[locale],
    currency: zone.currency
  };
}

export function formatGapPill(valuation: Valuation, copy: { belowMedian: string; aboveMedian: string; marketVerified: string; landNote: string; rentNote: string }, rent: boolean, land: boolean): string {
  if (rent) return copy.rentNote;
  if (land) return copy.landNote;
  if (!valuation.comparable || valuation.gapPct == null) return copy.marketVerified;
  const rounded = Math.round(valuation.gapPct);
  if (Math.abs(rounded) < 3) return copy.marketVerified;
  if (rounded < 0) return `${rounded} % ${copy.belowMedian}`;
  return `+${rounded} % ${copy.aboveMedian}`;
}

function haystack(property: Property): string {
  const zone = zoneOf(property);
  return normalize(
    [
      property.title_fr,
      property.title_en,
      property.title_ar,
      property.city,
      property.neighborhood_slug,
      zone?.name.fr,
      zone?.name.en,
      zone?.name.ar,
      zone?.cityLabel.fr,
      zone?.cityLabel.en,
      zone?.cityLabel.ar,
      ...(CITY_ALIASES[property.city] ?? [])
    ]
      .filter(Boolean)
      .join(' ')
  );
}

export function matchesQuery(property: Property, q: string): boolean {
  const needle = normalize(q);
  if (!needle) return true;
  return haystack(property).includes(needle);
}

export function filterProperties(
  properties: Property[],
  filters: CollectionFilters,
  currency: CurrencyCode,
  rates: RateTable
): Property[] {
  return properties.filter((property) => {
    const intent = listingIntentOf(property);
    const country = countryOfCity(property.city);
    if (filters.hub === 'ma' && country !== 'MA') return false;
    if (filters.hub === 'ae' && country !== 'AE') return false;
    if (filters.city && property.city !== filters.city) return false;
    if (filters.hood && property.neighborhood_slug !== filters.hood) return false;
    if (filters.intent === 'buy' && intent === 'rent') return false;
    if (filters.intent === 'offplan' && intent !== 'off_plan') return false;
    if (filters.intent === 'yield' && intent === 'rent') return false;
    if (filters.types.length && !filters.types.includes(listingTypeOf(property))) return false;
    if (filters.beds) {
      const beds = property.bedrooms_max ?? property.bedrooms_min ?? 0;
      if (beds < filters.beds) return false;
    }
    const price = priceIn(property, currency, rates);
    if (filters.minPrice && price < filters.minPrice) return false;
    if (filters.maxPrice && price > filters.maxPrice) return false;
    if (filters.goldenVisa && !qualifiesGoldenVisa(property, rates)) return false;
    if (filters.verified && !isVerifiedListing(property.slug)) return false;
    if (!filters.city && !filters.hood && filters.q && !matchesQuery(property, filters.q)) return false;
    return true;
  });
}

export function sortProperties(
  properties: Property[],
  sort: SortKey,
  locale: CollectionLocale,
  currency: CurrencyCode,
  rates: RateTable
): Property[] {
  const copy = [...properties];
  copy.sort((a, b) => {
    if (sort === 'price_asc') return priceIn(a, currency, rates) - priceIn(b, currency, rates);
    if (sort === 'price_desc') return priceIn(b, currency, rates) - priceIn(a, currency, rates);
    if (sort === 'surface') return b.surface_max - a.surface_max;
    if (sort === 'yield') return netYieldOf(b) - netYieldOf(a);
    const va = valuationOf(a, locale, rates);
    const vb = valuationOf(b, locale, rates);
    const ga = va.comparable && va.gapPct != null ? va.gapPct : 999;
    const gb = vb.comparable && vb.gapPct != null ? vb.gapPct : 999;
    if (ga !== gb) return ga - gb;
    return priceIn(a, currency, rates) - priceIn(b, currency, rates);
  });
  return copy;
}

export function buildSuggestions(
  query: string,
  locale: CollectionLocale,
  properties: Property[],
  hub: HubId,
  zones: ZoneRef[] = getZones()
): SearchHit[] {
  const needle = normalize(query);
  const hits: SearchHit[] = [];

  for (const city of FEATURED_CITIES) {
    if (hub === 'ma' && city.country !== 'MA') continue;
    if (hub === 'ae' && city.country !== 'AE') continue;
    const aliases = CITY_ALIASES[city.slug] ?? [];
    const blob = normalize([city.label.fr, city.label.en, city.label.ar, city.slug, ...aliases].join(' '));
    if (!needle || blob.includes(needle)) {
      hits.push({
        kind: 'city',
        id: `city:${city.slug}`,
        label: city.label[locale],
        hint: city.country === 'MA' ? (locale === 'ar' ? 'المغرب' : locale === 'en' ? 'Morocco' : 'Maroc') : locale === 'ar' ? 'الإمارات' : locale === 'en' ? 'UAE' : 'Émirats',
        city: city.slug
      });
    }
  }

  for (const zone of zones) {
    if (hub === 'ma' && zone.country !== 'MA') continue;
    if (hub === 'ae' && zone.country !== 'AE') continue;
    const blob = normalize([zone.name.fr, zone.name.en, zone.name.ar, zone.slug, zone.city, zone.cityLabel.fr, zone.cityLabel.en].join(' '));
    if (!needle || blob.includes(needle)) {
      hits.push({
        kind: 'hood',
        id: `hood:${zone.slug}`,
        label: zone.name[locale],
        hint: zone.cityLabel[locale],
        city: zone.city,
        hood: zone.slug
      });
    }
  }

  for (const property of properties) {
    if (hub === 'ma' && countryOfCity(property.city) !== 'MA') continue;
    if (hub === 'ae' && countryOfCity(property.city) !== 'AE') continue;
    if (!needle || matchesQuery(property, query)) {
      hits.push({
        kind: 'listing',
        id: `listing:${property.slug}`,
        label: titleOf(property, locale),
        hint: `${cityLabelOf(property.city, locale)} · ${hoodLabelOf(property, locale)}`,
        city: property.city,
        hood: property.neighborhood_slug,
        slug: property.slug
      });
    }
  }

  const cities = hits.filter((h) => h.kind === 'city').slice(0, needle ? 6 : 5);
  const hoods = hits.filter((h) => h.kind === 'hood').slice(0, needle ? 7 : 4);
  const listings = hits.filter((h) => h.kind === 'listing').slice(0, needle ? 6 : 3);
  return [...cities, ...hoods, ...listings];
}

export function filtersFromSearchParams(params: URLSearchParams): Partial<CollectionFilters> {
  const next: Partial<CollectionFilters> = {};
  const intent = params.get('intent');
  if (intent === 'off_plan' || intent === 'offplan') next.intent = 'offplan';
  else if (intent === 'yield' || intent === 'invest') next.intent = 'yield';
  else if (intent === 'sale' || intent === 'buy') next.intent = 'buy';
  const q = params.get('q');
  if (q) next.q = q;
  const city = params.get('city');
  if (city) next.city = city;
  const hood = params.get('hood');
  if (hood) next.hood = hood;
  const hub = params.get('hub');
  if (hub === 'ma' || hub === 'MA') next.hub = 'ma';
  else if (hub === 'ae' || hub === 'AE') next.hub = 'ae';
  else if (hub === 'all') next.hub = 'all';
  const budget = Number(params.get('budget') || params.get('max') || 0);
  if (budget > 0) next.maxPrice = budget;
  const category = params.get('category');
  if (category === 'villa' || category === 'penthouse' || category === 'terrain') next.types = [category];
  if (category === 'apartment' || category === 'off_plan') next.types = ['apartment'];
  const sort = params.get('sort');
  if (sort === 'gap' || sort === 'yield' || sort === 'price_asc' || sort === 'price_desc' || sort === 'surface') next.sort = sort;
  const view = params.get('view');
  if (view === 'grid' || view === 'split') next.view = view;
  if (params.get('gv') === '1') next.goldenVisa = true;
  if (params.get('verified') === '1') next.verified = true;
  const beds = Number(params.get('beds') || 0);
  if (beds) next.beds = beds;
  return next;
}

export function filtersToSearchParams(filters: CollectionFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.intent !== 'buy') params.set('intent', filters.intent === 'offplan' ? 'off_plan' : 'yield');
  if (filters.q) params.set('q', filters.q);
  if (filters.city) params.set('city', filters.city);
  if (filters.hood) params.set('hood', filters.hood);
  if (filters.hub !== 'all') params.set('hub', filters.hub);
  if (filters.types.length === 1) params.set('category', filters.types[0] === 'apartment' ? 'apartment' : filters.types[0]);
  if (filters.sort !== 'gap') params.set('sort', filters.sort);
  if (filters.view !== 'grid') params.set('view', filters.view);
  if (filters.goldenVisa) params.set('gv', '1');
  if (filters.verified) params.set('verified', '1');
  if (filters.beds) params.set('beds', String(filters.beds));
  return params;
}

export function summarizeFilters(filters: CollectionFilters, locale: CollectionLocale): string {
  const intent =
    filters.intent === 'offplan'
      ? locale === 'en'
        ? 'Off-plan'
        : locale === 'ar'
          ? 'مشاريع جديدة'
          : 'Programmes neufs'
      : filters.intent === 'yield'
        ? locale === 'en'
          ? 'Yield'
          : locale === 'ar'
            ? 'عائد'
            : 'Rendement'
        : locale === 'en'
          ? 'Buy'
          : locale === 'ar'
            ? 'شراء'
            : 'Acheter';
  const hub =
    filters.hub === 'ma'
      ? locale === 'en'
        ? 'Morocco'
        : locale === 'ar'
          ? 'المغرب'
          : 'Maroc'
      : filters.hub === 'ae'
        ? locale === 'en'
          ? 'UAE'
          : locale === 'ar'
            ? 'الإمارات'
            : 'Émirats'
        : '';
  const hood = filters.hood ? getZones().find((zone) => zone.slug === filters.hood)?.name[locale] ?? filters.hood : '';
  const bits = [
    intent,
    hub,
    filters.city ? cityLabelOf(filters.city, locale) : '',
    hood,
    !filters.city && !filters.hood ? filters.q : '',
    filters.types
      .map((type) =>
        type === 'villa'
          ? locale === 'ar'
            ? 'فيلا'
            : 'Villa'
          : type === 'penthouse'
            ? locale === 'ar'
              ? 'بنتهاوس'
              : 'Penthouse'
            : type === 'apartment'
              ? locale === 'en'
                ? 'Apartment'
                : locale === 'ar'
                  ? 'شقة'
                  : 'Appartement'
              : locale === 'en'
                ? 'Land'
                : locale === 'ar'
                  ? 'أرض'
                  : 'Terrain'
      )
      .join(', '),
    filters.beds ? `${filters.beds}+` : '',
    filters.goldenVisa ? 'Golden Visa' : '',
    filters.verified ? (locale === 'en' ? 'Verified agency' : locale === 'ar' ? 'وكالة موثّقة' : 'Agence vérifiée') : ''
  ].filter(Boolean);
  return bits.join(' · ') || (locale === 'en' ? 'All homes' : locale === 'ar' ? 'كل العقارات' : 'Tous les biens');
}

export const STORAGE_KEY = 'tivela-collection-saved-searches';

export interface SavedSearch {
  id: string;
  createdAt: string;
  label: string;
  filters: CollectionFilters;
}
