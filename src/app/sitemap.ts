import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getNeighborhoods, getProperties } from '@/lib/data';
import { absoluteUrl, localePath } from '@/lib/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, neighborhoods] = await Promise.all([getProperties(), getNeighborhoods()]);
  const now = new Date();

  const staticPages = ['', '/collection', '/marche', '/studio', '/contact', '/sell', '/workspace', '/login', '/signup'];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const page of staticPages) {
      entries.push({
        url: absoluteUrl(localePath(locale, page)),
        lastModified: now,
        changeFrequency: page === '' ? 'daily' : 'weekly',
        priority: page === '' ? 1 : 0.8,
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((l) => [l, absoluteUrl(localePath(l, page))])
          )
        }
      });
    }

    for (const p of properties) {
      entries.push({
        url: absoluteUrl(localePath(locale, `/collection/${p.slug}`)),
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((l) => [l, absoluteUrl(localePath(l, `/collection/${p.slug}`))])
          )
        }
      });
    }

    for (const n of neighborhoods) {
      entries.push({
        url: absoluteUrl(localePath(locale, `/marche/${n.city}/${n.slug}`)),
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((l) => [l, absoluteUrl(localePath(l, `/marche/${n.city}/${n.slug}`))])
          )
        }
      });
    }
  }

  return entries;
}
