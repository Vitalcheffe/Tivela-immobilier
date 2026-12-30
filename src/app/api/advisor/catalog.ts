import { dubaiZones, type DubaiZoneAggregate } from '@/data/dubai-zones';
import { moroccoZones, type MoroccoZoneAggregate } from '@/data/morocco-zones';
import { computeSmartEstimate, type EstimatePropertyType, type SmartEstimateResult } from '@/lib/smart-estimate';
import type { AdvisorLocale } from '@/components/advisor/types';

export type AdvisorZone = MoroccoZoneAggregate | DubaiZoneAggregate;

export const ADVISOR_ZONES: AdvisorZone[] = [...moroccoZones, ...dubaiZones];

export const ACQUISITION_MA = 6.6;
export const ACQUISITION_AE = 4.5;
export const HOLDING_MA = 18;
export const HOLDING_AE = 16;
export const DUBAI_RENTAL_TAX = 0;

const CITY_ALIASES: Record<string, string[]> = {
  casablanca: ['casablanca', 'casa', 'الدار البيضاء', 'كازا'],
  rabat: ['rabat', 'الرباط'],
  marrakech: ['marrakech', 'marrakesh', 'مراكش'],
  tanger: ['tanger', 'tangier', 'طنجة'],
  dubai: ['dubai', 'dubaï', 'dubay', 'دبي'],
  agadir: ['agadir', 'أكادير'],
  mohammedia: ['mohammedia', 'المحمدية'],
  'el-jadida': ['el jadida', 'el-jadida', 'الجديدة'],
  fes: ['fes', 'fès', 'fez', 'فاس'],
  kenitra: ['kenitra', 'kénitra', 'القنيطرة'],
  meknes: ['meknes', 'meknès', 'مكناس'],
  oujda: ['oujda', 'وجدة']
};

const ZONE_ALIASES: Record<string, string[]> = {
  'anfa-prestige': ['anfa', 'casa anfa', 'anfa prestige', 'أنفا'],
  'bouskoura-golf': ['bouskoura', 'bouskoura golf', 'بوسكورة'],
  'dar-bouazza-ocean': ['dar bouazza', 'dar-bouazza', 'دار بوعزة'],
  'ain-diab': ['ain diab', 'ain-diab', 'عين الذياب'],
  'val-danfa': ["val d'anfa", 'val danfa', 'فال دانفا'],
  palmeraie: ['palmeraie', 'النخيل'],
  gueliz: ['gueliz', 'guéliz', 'كيليز'],
  hivernage: ['hivernage', 'الشتاء'],
  amelkis: ['amelkis', 'أملكيس'],
  malabata: ['malabata', 'مالاباطا'],
  'cap-spartel': ['cap spartel', 'رأس سبارطيل'],
  souissi: ['souissi appart', 'souissi apartments', 'السويسي شقق'],
  'souissi-villas': ['souissi villa', 'souissi villas', 'souissi terrain'],
  'hay-riad': ['hay riad', 'hay-riad', 'حي الرياض'],
  'dubai-hills': ['dubai hills', 'hills estate', 'دبي هيلز'],
  'palm-jumeirah': ['palm jumeirah', 'palm', 'the palm', 'نخلة جميرا', 'نخيل جميرا'],
  'downtown-dubai': ['downtown', 'downtown dubai', 'burj', 'وسط مدينة دبي'],
  'dubai-marina': ['dubai marina', 'marina', 'مرسى دبي'],
  'business-bay': ['business bay', 'الخليج التجاري'],
  jvc: ['jvc', 'jumeirah village'],
  'creek-harbour': ['creek harbour', 'creek harbor', 'dubai creek', 'خور دبي'],
  'emirates-hills': ['emirates hills'],
  meydan: ['meydan', 'ميدان']
};

export function localePath(locale: AdvisorLocale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `/${locale}${clean}`;
}

export function zoneBySlug(slug: string): AdvisorZone | undefined {
  return ADVISOR_ZONES.find((z) => z.slug === slug);
}

export function zonesInCity(city: string): AdvisorZone[] {
  return ADVISOR_ZONES.filter((z) => z.city === city);
}

export function netYieldPct(zone: AdvisorZone): number {
  const acquisition = zone.country === 'MA' ? ACQUISITION_MA : ACQUISITION_AE;
  const holding = zone.country === 'MA' ? HOLDING_MA : HOLDING_AE;
  return Math.round(((zone.grossYieldPct * (1 - holding / 100)) / (1 + acquisition / 100)) * 10) / 10;
}

export function formatInt(value: number, locale: AdvisorLocale): string {
  const tag = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(Math.round(value));
}

export function formatPct(value: number, locale: AdvisorLocale): string {
  const tag = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(value)} %`;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9\u0600-\u06ff\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function includesAlias(haystack: string, alias: string): boolean {
  const needle = normalize(alias);
  if (!needle) return false;
  if (needle.length <= 3) {
    return new RegExp(`(?:^|\\s)${needle}(?:\\s|$)`).test(haystack);
  }
  return haystack.includes(needle);
}

export function detectCity(text: string): string | null {
  const hay = normalize(text);
  const hits = Object.entries(CITY_ALIASES)
    .map(([city, aliases]) => {
      const match = aliases.find((alias) => includesAlias(hay, alias));
      return match ? { city, length: normalize(match).length } : null;
    })
    .filter((x): x is { city: string; length: number } => Boolean(x))
    .sort((a, b) => b.length - a.length);
  return hits[0]?.city ?? null;
}

export function detectZone(text: string, cityHint?: string | null): AdvisorZone | null {
  const hay = normalize(text);
  const pool = cityHint ? ADVISOR_ZONES.filter((z) => z.city === cityHint) : ADVISOR_ZONES;
  const scored = pool
    .map((zone) => {
      const aliases = [
        zone.slug,
        zone.slug.replace(/-/g, ' '),
        zone.name.fr,
        zone.name.en,
        zone.name.ar,
        ...(ZONE_ALIASES[zone.slug] ?? [])
      ];
      const match = aliases
        .map((alias) => normalize(alias))
        .filter((alias) => alias.length >= 3 && includesAlias(hay, alias))
        .sort((a, b) => b.length - a.length)[0];
      return match ? { zone, length: match.length } : null;
    })
    .filter((x): x is { zone: AdvisorZone; length: number } => Boolean(x))
    .sort((a, b) => b.length - a.length);

  if (scored[0]) return scored[0].zone;

  if (includesAlias(hay, 'souissi') && cityHint !== 'dubai') {
    return zoneBySlug(includesAlias(hay, 'villa') || includesAlias(hay, 'terrain') ? 'souissi-villas' : 'souissi') ?? null;
  }
  return null;
}

export function detectZoneFromRoute(route?: string): AdvisorZone | null {
  if (!route) return null;
  const match = route.match(/\/marche\/([^/]+)\/([^/?#]+)/);
  if (!match) return null;
  return ADVISOR_ZONES.find((z) => z.city === match[1] && z.slug === match[2]) ?? null;
}

export function detectSurface(text: string): number | null {
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*(?:m²|m2|m\^2|sqm|sq\.?\s*m|metres?\s*carres?|mètres?\s*carrés?|متر(?:اً| مربع)?)/i);
  if (!match) {
    const loose = text.match(/\b(\d{2,4})\s*(?:m|metres?|mètres?)\b/i);
    if (!loose) return null;
    const value = Number(loose[1]);
    return value >= 15 && value <= 8000 ? value : null;
  }
  const value = Number(match[1].replace(',', '.'));
  return Number.isFinite(value) && value >= 15 && value <= 8000 ? value : null;
}

export function detectBudget(text: string): { amount: number; currency: 'MAD' | 'AED' | 'EUR' | 'USD' } | null {
  const currency: 'MAD' | 'AED' | 'EUR' | 'USD' | null = /\b(aed|dhs|dirhams?\s*(uae|emirats?))\b/i.test(text)
    ? 'AED'
    : /\b(eur|euros?)\b|€/i.test(text)
      ? 'EUR'
      : /\b(usd|dollars?)\b|\$/i.test(text)
        ? 'USD'
        : /\b(mad|dh|dirhams?)\b/i.test(text)
          ? 'MAD'
          : null;

  const million = text.match(/(\d+(?:[.,]\d+)?)\s*(?:millions?|mdh|mio)\b/i) ?? text.match(/(\d+(?:[.,]\d+)?)\s*m(?![²2a-z])/i);
  if (million) {
    const amount = Number(million[1].replace(',', '.')) * 1_000_000;
    if (amount >= 300_000) return { amount, currency: currency ?? 'MAD' };
  }

  const raw = text.match(/\b(\d{1,3}(?:[\s.,]\d{3}){1,4}|\d{6,9})\b/);
  if (raw) {
    const amount = Number(raw[1].replace(/[\s.,]/g, ''));
    if (amount >= 300_000) return { amount, currency: currency ?? 'MAD' };
  }
  return currency ? { amount: 0, currency } : null;
}

export function detectPropertyType(text: string, zone?: AdvisorZone | null): EstimatePropertyType {
  if (/\bpenthouses?\b|بنتهاوس/i.test(text)) return 'penthouse';
  if (/\bvillas?\b|فيلا|فلل/i.test(text)) return 'villa';
  if (/\b(terrains?|land|parcelle|أرض)\b/i.test(text)) return 'terrain';
  if (/\b(appartements?|apartments?|شقة|شقق)\b/i.test(text)) return 'apartment';
  if (zone?.assetClass === 'villa') return 'villa';
  if (zone?.assetClass === 'land') return 'terrain';
  return 'apartment';
}

export function estimateZone(
  zone: AdvisorZone,
  surfaceSqm: number,
  propertyType: EstimatePropertyType,
  locale: AdvisorLocale
): SmartEstimateResult {
  return computeSmartEstimate({
    city: zone.city,
    zone: zone.slug,
    propertyType,
    surfaceSqm,
    locale
  });
}

export function citySnapshot(city: string) {
  const zones = zonesInCity(city);
  if (zones.length === 0) return null;
  const medians = zones.map((z) => z.medianPricePerSqm);
  const avgGross = zones.reduce((sum, z) => sum + z.grossYieldPct, 0) / zones.length;
  const avgNet = zones.reduce((sum, z) => sum + netYieldPct(z), 0) / zones.length;
  return {
    city,
    country: zones[0].country,
    currency: zones[0].currency,
    cityLabel: zones[0].cityLabel,
    zoneCount: zones.length,
    minMedian: Math.min(...medians),
    maxMedian: Math.max(...medians),
    avgGross: Math.round(avgGross * 10) / 10,
    avgNet: Math.round(avgNet * 10) / 10,
    flagship: [...zones].sort((a, b) => b.sampleCount - a.sampleCount)[0],
    zones
  };
}
