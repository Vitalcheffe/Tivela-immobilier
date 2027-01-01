import pagesJson from '@/data/search-universe/pages.json';
import keywordsJson from '@/data/search-universe/keywords.json';
import type { UniverseLang, UniversePage, UniversePair, UniverseTemplate } from './types';

const PAGES = pagesJson as UniversePage[];
const KEYWORDS = keywordsJson as Record<string, { fr: string[]; en: string[] }>;

const PAGE_BY_SLUG = new Map(PAGES.map((page) => [page.slug, page]));
const PAIRS = new Map<string, UniversePair>();

for (const page of PAGES) {
  const current = PAIRS.get(page.cluster) ?? ({ cluster: page.cluster } as UniversePair);
  if (page.lang === 'fr') current.fr = page;
  if (page.lang === 'en') current.en = page;
  PAIRS.set(page.cluster, current);
}

export const CITY_ALIASES: Record<string, string> = {
  tangier: 'tanger',
  tanger: 'tanger',
  fez: 'fes',
  fes: 'fes',
  morocco: 'maroc',
  maroc: 'maroc',
  uae: 'emirats',
  emirats: 'emirats'
};

export function universePages(): UniversePage[] {
  return PAGES;
}

export function universePageBySlug(slug: string): UniversePage | undefined {
  return PAGE_BY_SLUG.get(slug);
}

export function universePair(cluster: string): UniversePair | undefined {
  const pair = PAIRS.get(cluster);
  if (!pair?.fr || !pair?.en) return undefined;
  return pair;
}

export function universePairForPage(page: UniversePage): UniversePair | undefined {
  return universePair(page.cluster);
}

export function universeKeywords(cluster: string, lang: UniverseLang): string[] {
  return KEYWORDS[cluster]?.[lang] ?? [];
}

export function pathWithoutLocale(slug: string): string {
  return slug.replace(/^\/(fr|en|ar)/, '') || '/';
}

export function localeOfSlug(slug: string): UniverseLang | null {
  if (slug.startsWith('/fr/')) return 'fr';
  if (slug.startsWith('/en/')) return 'en';
  return null;
}

export function universePagesForLang(lang: UniverseLang): UniversePage[] {
  return PAGES.filter((page) => page.lang === lang);
}

export function universePagesByTemplate(template: UniverseTemplate, lang?: UniverseLang): UniversePage[] {
  return PAGES.filter((page) => page.template === template && (!lang || page.lang === lang));
}

export function hubPath(lang: UniverseLang): string {
  return lang === 'fr' ? '/fr/investir' : '/en/invest';
}

export function counterpartSlug(page: UniversePage): string {
  const pair = universePairForPage(page);
  if (!pair) return page.slug;
  return page.lang === 'fr' ? pair.en.slug : pair.fr.slug;
}

export function findUniversePage(locale: string, path: string): UniversePage | undefined {
  if (locale !== 'fr' && locale !== 'en') return undefined;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return universePageBySlug(`/${locale}${normalized === '/' ? '' : normalized}`);
}

export function canonicalCitySlug(slug: string): string {
  return CITY_ALIASES[slug] ?? slug;
}

export function pagePlaceKey(page: UniversePage): string {
  const path = pathWithoutLocale(page.slug);
  const parts = path.split('/').filter(Boolean);
  if (page.template === 'community') return canonicalCitySlug(parts[1] ?? '');
  if (page.template === 'city-invest' || page.template === 'off-plan-city') {
    const raw = parts[1] === 'developers' || parts[1] === 'promoteurs' ? 'dubai' : (parts[1] ?? parts[0] ?? '');
    return canonicalCitySlug(raw);
  }
  if (page.template === 'luxury-city') {
    if (page.cluster.includes('dubai')) return 'dubai';
    if (page.cluster.includes('marrakech')) return 'marrakech';
    if (page.cluster.includes('casablanca')) return 'casablanca';
    if (page.cluster.includes('rabat')) return 'rabat';
    if (page.cluster.includes('tangier') || page.cluster.includes('tanger')) return 'tanger';
    if (page.cluster.includes('abu-dhabi')) return 'abu-dhabi';
    if (page.cluster.includes('essaouira')) return 'essaouira';
    return canonicalCitySlug(parts[1] ?? '');
  }
  if (page.template === 'golden-visa') return parts[1] ?? 'dubai';
  if (page.template === 'costs' && page.slug.includes('abu-dhabi')) return 'abu-dhabi';
  if (page.market === 'UAE') return 'uae';
  if (page.market === 'Morocco+UAE') return 'maroc';
  return 'maroc';
}

export function pageZoneSlug(page: UniversePage): string | null {
  if (page.template !== 'community') return null;
  const parts = pathWithoutLocale(page.slug).split('/').filter(Boolean);
  return parts[2] ?? null;
}

export function isUniverseTemplate(value: string): value is UniverseTemplate {
  return (
    value === 'city-invest' ||
    value === 'community' ||
    value === 'off-plan-city' ||
    value === 'luxury-city' ||
    value === 'comparison' ||
    value === 'guide' ||
    value === 'golden-visa' ||
    value === 'mortgage' ||
    value === 'costs' ||
    value === 'audience'
  );
}
