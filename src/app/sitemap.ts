import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getAgencies, getDeveloperProjects, getMarketZones, getProperties, zonePathOf } from '@/lib/data';
import { GUIDE_SLUGS, GUIDES, guidePath } from '@/data/guides';
import { PILLAR_GUIDES } from '@/data/pillar-guides';
import { HUB_CITIES, HUB_TYPES, hubIndexable, zonesForCity, zonesForType } from '@/lib/seo-hubs';
import { zoneIndexable } from '@/features/quartiers/indexable';
import { absoluteUrl, languageAlternates, localePath } from '@/lib/seo';
import { universePages } from '@/lib/search-universe/catalog';
import { universeIndexable } from '@/lib/search-universe/indexability';
import { universeLanguageAlternates } from '@/lib/search-universe/metadata';

const INDEXABLE_STATIC_PAGES = [
  '',
  '/collection',
  '/collection/comparer',
  '/programmes',
  '/carte',
  '/simulateur',
  '/estimation',
  '/agences',
  '/vendre-express',
  '/tarifs',
  '/marche',
  '/studio',
  '/contact',
  '/sell',
  '/match',
  '/marche/comparer',
  '/investir',
  '/golden-visa',
  '/rapport-marche',
  '/acheter',
  '/pour-agences',
  '/pour-agents',
  '/pour-proprietaires',
  '/pour-promoteurs',
  '/pour-acheteurs',
  '/memo',
  '/off-market',
  '/guides',
  '/brand',
  '/a-propos',
  '/mentions-legales',
  '/confidentialite',
  '/processus-achat',
  '/diaspora',
  '/dakhla',
  '/conseiller',
  '/advisor'
] as const;

function sitemapEntry(
  path: string,
  lastModified: Date,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
): MetadataRoute.Sitemap {
  return routing.locales.map((locale) => ({
    url: absoluteUrl(localePath(locale, path)),
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages: languageAlternates(path) }
  }));
}

export async function generateSitemaps() {
  return [{ id: 'pages' }, { id: 'listings' }, { id: 'programmes' }, { id: 'zones' }, { id: 'guides' }, { id: 'universe' }];
}

export default async function sitemap({ id }: { id: string }): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  if (id === 'listings') {
    const [properties, agencies] = await Promise.all([getProperties(), getAgencies()]);
    return [
      ...properties.flatMap((property) => sitemapEntry(`/collection/${property.slug}`, now, 0.7, 'weekly')),
      ...agencies.flatMap((agency) => sitemapEntry(`/agences/${agency.slug}`, now, 0.6, 'weekly'))
    ];
  }

  if (id === 'programmes') {
    const projects = await getDeveloperProjects();
    const developers = Array.from(new Set(projects.map((project) => project.developer_slug).filter((slug): slug is string => Boolean(slug))));
    return [
      ...projects.flatMap((project) => [
        ...sitemapEntry(`/programmes/${project.slug}`, now, 0.7, 'weekly'),
        ...sitemapEntry(`/p/${project.slug}`, now, 0.6, 'weekly')
      ]),
      ...developers.flatMap((slug) => sitemapEntry(`/promoteurs/${slug}`, now, 0.55, 'weekly'))
    ];
  }

  if (id === 'zones') {
    const zones = await getMarketZones();
    const entries = zones.filter(zoneIndexable).flatMap((zone) =>
      sitemapEntry(zonePathOf(zone), zone.updated_at ? new Date(zone.updated_at) : now, 0.6, 'monthly')
    );
    for (const city of HUB_CITIES) {
      const cityZones = zonesForCity(zones, city);
      if (!hubIndexable(cityZones)) continue;
      const stamp = cityZones[0]?.updated_at ? new Date(cityZones[0].updated_at) : now;
      entries.push(...sitemapEntry(`/marche/${city}`, stamp, 0.8, 'weekly'));
      entries.push(...sitemapEntry(`/acheter/${city}`, stamp, 0.75, 'weekly'));
      entries.push(...sitemapEntry(`/off-plan/${city}`, stamp, 0.7, 'weekly'));
      for (const type of HUB_TYPES) {
        if (hubIndexable(zonesForType(cityZones, type))) {
          entries.push(...sitemapEntry(`/acheter/${city}/${type}`, stamp, 0.65, 'weekly'));
        }
      }
    }
    if (hubIndexable(zones.filter((zone) => zone.country === 'MA'))) {
      entries.push(...sitemapEntry('/profils/mre', now, 0.7, 'monthly'));
      entries.push(...sitemapEntry('/profils/investisseur-etranger', now, 0.7, 'monthly'));
    }
    if (hubIndexable(zones.filter((zone) => zone.city === 'dubai'))) {
      entries.push(...sitemapEntry('/profils/golden-visa', now, 0.7, 'monthly'));
    }
    return entries;
  }

  if (id === 'universe') {
    const zones = await getMarketZones();
    const hubs = [
      {
        url: absoluteUrl('/fr/investir'),
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.9,
        alternates: { languages: { fr: absoluteUrl('/fr/investir'), en: absoluteUrl('/en/invest'), 'x-default': absoluteUrl('/fr/investir') } }
      },
      {
        url: absoluteUrl('/en/invest'),
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.9,
        alternates: { languages: { fr: absoluteUrl('/fr/investir'), en: absoluteUrl('/en/invest'), 'x-default': absoluteUrl('/fr/investir') } }
      }
    ];
    return [
      ...hubs,
      ...universePages()
        .filter((page) => universeIndexable(page, zones))
        .map((page) => ({
          url: absoluteUrl(page.slug),
          lastModified: now,
          changeFrequency: 'weekly' as const,
          priority: page.priority === 'P0' ? 0.8 : 0.6,
          alternates: { languages: universeLanguageAlternates(page) }
        }))
    ];
  }

  if (id === 'guides') {
    const guides = [...GUIDES, ...PILLAR_GUIDES];
    return guides.flatMap((guide) => sitemapEntry(guidePath(guide.slug), new Date(guide.updated), 0.85, 'monthly'));
  }

  return INDEXABLE_STATIC_PAGES.flatMap((page) => sitemapEntry(page, now, page === '' ? 1 : 0.8, page === '' ? 'daily' : 'weekly'));
}

export { GUIDE_SLUGS };
