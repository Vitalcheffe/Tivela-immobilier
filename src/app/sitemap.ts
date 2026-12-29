import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getNeighborhoods, getProperties } from '@/lib/data';
import { absoluteUrl, languageAlternates, localePath } from '@/lib/seo';

const INDEXABLE_STATIC_PAGES = ['', '/collection', '/marche', '/studio', '/contact', '/sell'] as const;

/** Chemins marché indexables. Ajouter ici les hubs ville / zone dès qu’ils existent. */
export function marketSitemapPaths(
  neighborhoods: { city: string; slug: string }[]
): string[] {
  const neighborhoodPaths = neighborhoods.map((n) => `/marche/${n.city}/${n.slug}`);
  return neighborhoodPaths;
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
  const [properties, neighborhoods] = await Promise.all([getProperties(), getNeighborhoods()]);
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const page of INDEXABLE_STATIC_PAGES) {
    entries.push(...sitemapEntry(page, now, page === '' ? 1 : 0.8, page === '' ? 'daily' : 'weekly'));
  }

  for (const property of properties) {
    entries.push(...sitemapEntry(`/collection/${property.slug}`, now, 0.7, 'weekly'));
  }

  for (const path of marketSitemapPaths(neighborhoods)) {
    entries.push(...sitemapEntry(path, now, 0.6, 'monthly'));
  }

  return entries;
}
