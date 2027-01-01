import type {
  CurrencyCode,
  DeveloperProject,
  PaymentStep,
  ProgrammeFloorPlan,
  ProgrammeGalleryItem,
  ProgrammeMilestone,
  ProgrammeUnitType
} from '@/lib/types';

export type ProgrammeLocale = 'fr' | 'en' | 'ar';
export type ProgrammeMarket = 'all' | 'MA' | 'AE';
export type ProgrammeStatusFilter = 'all' | 'launching' | 'selling' | 'sold_out' | 'delivered';

export interface OffPlanProgramme {
  id: string;
  slug: string;
  title: Record<ProgrammeLocale, string>;
  description: Record<ProgrammeLocale, string>;
  developerName: string;
  developerSlug: string | null;
  city: string;
  zone: string | null;
  country: 'MA' | 'AE';
  unitsTotal: number | null;
  unitsAvailable: number | null;
  priceFrom: number | null;
  currency: CurrencyCode;
  delivery: string | null;
  status: string;
  lat: number | null;
  lng: number | null;
  coverSrc: string;
  gallery: ProgrammeGalleryItem[];
  paymentPlan: PaymentStep[];
  milestones: ProgrammeMilestone[];
  unitTypes: ProgrammeUnitType[];
  floorPlans: ProgrammeFloorPlan[];
  amenities: Record<ProgrammeLocale, string[]>;
  progressPct: number | null;
  brochureUrl: string | null;
  heroVideoUrl: string | null;
  isSample: boolean;
}

const CITY_GPS: Record<string, [number, number]> = {
  casablanca: [33.5731, -7.5898],
  bouskoura: [33.4489, -7.6497],
  marrakech: [31.6295, -7.9811],
  rabat: [34.0209, -6.8416],
  tanger: [35.7595, -5.834],
  agadir: [30.4278, -9.5981],
  dubai: [25.2048, 55.2708],
  'abu-dhabi': [24.4539, 54.3773],
  'ras-al-khaimah': [25.7895, 55.9432],
  sharjah: [25.3463, 55.4209]
};

const COVER_FALLBACK = '/media/editorial/villa-lumen.jpg';

function asCountry(value: string): 'MA' | 'AE' {
  return value === 'AE' ? 'AE' : 'MA';
}

function asCurrency(project: DeveloperProject): CurrencyCode {
  if (project.currency === 'AED' || project.currency === 'MAD' || project.currency === 'EUR' || project.currency === 'USD') {
    return project.currency;
  }
  if (project.price_from_aed != null && project.price_from_mad == null) return 'AED';
  return asCountry(project.country) === 'AE' ? 'AED' : 'MAD';
}

function priceFromOf(project: DeveloperProject, currency: CurrencyCode): number | null {
  if (currency === 'AED') return project.price_from_aed ?? project.price_from_mad;
  return project.price_from_mad ?? project.price_from_aed;
}

function localizedTitle(project: DeveloperProject): Record<ProgrammeLocale, string> {
  return {
    fr: project.title_fr || project.title,
    en: project.title_en || project.title,
    ar: project.title_ar || project.title
  };
}

function localizedDescription(project: DeveloperProject): Record<ProgrammeLocale, string> {
  return {
    fr: project.description_fr || '',
    en: project.description_en || project.description_fr || '',
    ar: project.description_ar || project.description_fr || ''
  };
}

function galleryOf(project: DeveloperProject): ProgrammeGalleryItem[] {
  const items = Array.isArray(project.gallery) ? project.gallery.filter((item) => item?.src) : [];
  if (items.length) return items;
  const cover = project.cover_src || COVER_FALLBACK;
  return [
    {
      src: cover,
      alt_fr: project.title,
      alt_en: project.title,
      alt_ar: project.title
    }
  ];
}

function coordsOf(project: DeveloperProject): { lat: number | null; lng: number | null } {
  if (project.lat != null && project.lng != null && Number.isFinite(project.lat) && Number.isFinite(project.lng)) {
    return { lat: project.lat, lng: project.lng };
  }
  const city = project.city.trim().toLowerCase().replace(/\s+/g, '-');
  const gps = CITY_GPS[city] ?? CITY_GPS[city === 'dubaï' ? 'dubai' : city];
  return gps ? { lat: gps[0], lng: gps[1] } : { lat: null, lng: null };
}

export function toOffPlanProgramme(project: DeveloperProject): OffPlanProgramme {
  const currency = asCurrency(project);
  const gallery = galleryOf(project);
  const coords = coordsOf(project);
  return {
    id: project.id,
    slug: project.slug,
    title: localizedTitle(project),
    description: localizedDescription(project),
    developerName: project.developer_name?.trim() || '',
    developerSlug: project.developer_slug ?? null,
    city: project.city,
    zone: project.zone,
    country: asCountry(project.country),
    unitsTotal: project.units_total,
    unitsAvailable: project.units_available,
    priceFrom: priceFromOf(project, currency),
    currency,
    delivery: project.delivery_quarter,
    status: project.status || 'selling',
    lat: coords.lat,
    lng: coords.lng,
    coverSrc: project.cover_src || gallery[0]?.src || COVER_FALLBACK,
    gallery,
    paymentPlan: Array.isArray(project.payment_plan) ? project.payment_plan : [],
    milestones: Array.isArray(project.milestones) ? project.milestones : [],
    unitTypes: Array.isArray(project.unit_types) ? project.unit_types : [],
    floorPlans: Array.isArray(project.floor_plans) ? project.floor_plans : [],
    amenities: {
      fr: project.amenities_fr ?? [],
      en: project.amenities_en ?? [],
      ar: project.amenities_ar ?? []
    },
    progressPct: project.progress_pct ?? null,
    brochureUrl: project.brochure_url ?? null,
    heroVideoUrl: project.hero_video_url ?? null,
    isSample: Boolean(project.is_demo)
  };
}

export function programmeTitle(programme: OffPlanProgramme, locale: ProgrammeLocale): string {
  return programme.title[locale] || programme.title.fr;
}

export function programmeDescription(programme: OffPlanProgramme, locale: ProgrammeLocale): string {
  return programme.description[locale] || programme.description.fr;
}

export function programmeAmenities(programme: OffPlanProgramme, locale: ProgrammeLocale): string[] {
  const list = programme.amenities[locale];
  return list.length ? list : programme.amenities.fr;
}

export type ProgrammeSort = 'newest' | 'price_asc' | 'price_desc' | 'delivery' | 'availability';

export interface ProgrammeFilters {
  market: ProgrammeMarket;
  city: string;
  zone: string;
  developer: string;
  status: ProgrammeStatusFilter;
  q: string;
  maxPrice: number;
  sort: ProgrammeSort;
}

export const DEFAULT_PROGRAMME_FILTERS: ProgrammeFilters = {
  market: 'all',
  city: '',
  zone: '',
  developer: '',
  status: 'all',
  q: '',
  maxPrice: 0,
  sort: 'newest'
};

export function filterProgrammes(programmes: OffPlanProgramme[], filters: ProgrammeFilters): OffPlanProgramme[] {
  const needle = filters.q.trim().toLowerCase();
  const filtered = programmes.filter((programme) => {
    if (filters.market !== 'all' && programme.country !== filters.market) return false;
    if (filters.city && programme.city.toLowerCase() !== filters.city.toLowerCase()) return false;
    if (filters.zone && (programme.zone || '').toLowerCase() !== filters.zone.toLowerCase()) return false;
    if (filters.developer && (programme.developerSlug || programme.developerName).toLowerCase() !== filters.developer.toLowerCase()) return false;
    if (filters.status !== 'all' && programme.status !== filters.status) return false;
    if (filters.maxPrice && programme.priceFrom != null && programme.priceFrom > filters.maxPrice) return false;
    if (!needle) return true;
    const hay = [
      programme.title.fr,
      programme.title.en,
      programme.title.ar,
      programme.developerName,
      programme.city,
      programme.zone ?? '',
      programme.slug
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(needle);
  });
  const sorted = [...filtered];
  if (filters.sort === 'price_asc') sorted.sort((a, b) => (a.priceFrom ?? Infinity) - (b.priceFrom ?? Infinity));
  if (filters.sort === 'price_desc') sorted.sort((a, b) => (b.priceFrom ?? 0) - (a.priceFrom ?? 0));
  if (filters.sort === 'availability') sorted.sort((a, b) => (b.unitsAvailable ?? 0) - (a.unitsAvailable ?? 0));
  if (filters.sort === 'delivery') sorted.sort((a, b) => (a.delivery || '').localeCompare(b.delivery || ''));
  return sorted;
}

export function programmeStatusLabel(status: string, locale: ProgrammeLocale): string {
  const labels: Record<string, Record<ProgrammeLocale, string>> = {
    launching: { fr: 'Lancement', en: 'Launching', ar: 'إطلاق' },
    selling: { fr: 'En commercialisation', en: 'Selling', ar: 'قيد البيع' },
    sold_out: { fr: 'Épuisé', en: 'Sold out', ar: 'مباع' },
    delivered: { fr: 'Livré', en: 'Delivered', ar: 'مسلّم' },
    draft: { fr: 'Brouillon', en: 'Draft', ar: 'مسودة' }
  };
  return labels[status]?.[locale] ?? status;
}

export function programmeCityLabel(city: string, locale: ProgrammeLocale): string {
  const key = city.trim().toLowerCase();
  const labels: Record<string, Record<ProgrammeLocale, string>> = {
    casablanca: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    dubai: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    marrakech: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    rabat: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    tanger: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' }
  };
  return labels[key]?.[locale] ?? city;
}

export function paymentPlanSummary(plan: PaymentStep[], locale: ProgrammeLocale): string {
  if (!plan.length) return '';
  return plan
    .map((step) => {
      const label = locale === 'ar' ? step.label_ar : locale === 'en' ? step.label_en : step.label_fr;
      return `${step.pct}% ${label}`;
    })
    .join(' · ');
}
