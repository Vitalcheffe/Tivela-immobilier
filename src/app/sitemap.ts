import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getProperties } from '@/lib/data';
import { getDeveloperProjects, getMarketZones, zonePathOf } from '@/lib/data';
import { GUIDE_SLUGS, guidePath } from '@/data/guides';
import { absoluteUrl, languageAlternates, localePath } from '@/lib/seo';

const INDEXABLE_STATIC_PAGES = [
  '',
  '/collection',
  '/collection/comparer',
  '/programmes',
  '/carte',
  '/simulateur',
  '/agences',
  '/vendre-express',
  '/tarifs',
  '/marche',
  '/studio',
  '/contact',
  '/sell',
  '/match',
  '/marche/comparer'
] as const;

/** Pages de prospection persona : 5 routes × FR/EN/AR. */
const PERSONA_PROSPECTION_PAGES = [
  '/pour-agences',
  '/pour-agents',
  '/pour-proprietaires',
  '/pour-promoteurs',
  '/pour-acheteurs'
] as const;

/** Hubs d’intelligence institutionnelle : mémo, data room NDA, guides. */
const INTELLIGENCE_HUBS = ['/memo', '/off-market', '/guides'] as const;

/** Chemins marché indexables : 56 zones Maroc + Dubaï. */
export async function marketSitemapPaths(): Promise<string[]> {
  const zones = await getMarketZones();
  return zones.map((zone) => zonePathOf(zone));
}

/** Six dossiers éditoriaux `/guides/[slug]`. */
export function guideSitemapPaths(): string[] {
  return GUIDE_SLUGS.map((slug) => guidePath(slug));
}

function sitemapEntry(
  path: string,
  now: Date,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
): MetadataRoute.Sitemap {
  return routing.locales.map((locale) => ({
    url: absoluteUrl(localePath(locale, path)),
    lastModified: now,
    changeFrequency,
    priority,
    alternates: { languages: languageAlternates(path) }
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, projects, marketPaths] = await Promise.all([getProperties(), getDeveloperProjects(), marketSitemapPaths()]);
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const page of INDEXABLE_STATIC_PAGES) {
    entries.push(...sitemapEntry(page, now, page === '' ? 1 : 0.8, page === '' ? 'daily' : 'weekly'));
  }

  for (const page of PERSONA_PROSPECTION_PAGES) {
    entries.push(...sitemapEntry(page, now, 0.9, 'weekly'));
  }

  for (const page of INTELLIGENCE_HUBS) {
    entries.push(...sitemapEntry(page, now, 0.9, 'weekly'));
  }

  for (const path of guideSitemapPaths()) {
    entries.push(...sitemapEntry(path, now, 0.85, 'monthly'));
  }

  for (const property of properties) {
    entries.push(...sitemapEntry(`/collection/${property.slug}`, now, 0.7, 'weekly'));
  }

  for (const project of projects) {
    entries.push(...sitemapEntry(`/programmes/${project.slug}`, now, 0.7, 'weekly'));
  }

  for (const path of marketPaths) {
    entries.push(...sitemapEntry(path, now, 0.6, 'monthly'));
  }

  return entries;
}
