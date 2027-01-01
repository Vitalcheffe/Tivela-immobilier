import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ListingExperience } from '@/components/property/ListingExperience';
import { ViewBeacon } from '@/components/property/ViewBeacon';
import { getMarketZones, getNeighborhoodBySlug, getProperties, getProperty, toZoneMedian } from '@/lib/data';
import { buildListingJsonLd, buildMetadata, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
export function generateStaticParams() {
  return ['fr', 'en', 'ar'].map((locale) => ({ locale, slug: '_' }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getProperty(slug);
  if (!p) notFound();
  const title = locale === 'ar' ? p.title_ar : locale === 'en' ? p.title_en : p.title_fr;
  const description = (locale === 'ar' ? p.description_ar : locale === 'en' ? p.description_en : p.description_fr).slice(0, 155);
  return buildMetadata({
    title: `${title} — Tivela`,
    description,
    path: `/collection/${slug}`,
    locale: locale as Locale,
    ogImage: p.gallery.find((g) => g.src)?.src
  });
}

export default async function PropertyPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  const p = await getProperty(slug);
  if (!p) notFound();

  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const loc = locale as 'fr' | 'en' | 'ar';
  const title = loc === 'ar' ? p.title_ar : loc === 'en' ? p.title_en : p.title_fr;
  const description = loc === 'ar' ? p.description_ar : loc === 'en' ? p.description_en : p.description_fr;
  const hood = await getNeighborhoodBySlug(p.neighborhood_slug);
  const images = p.gallery.filter((g) => g.src).map((g) => ({
    src: g.src as string,
    alt: loc === 'ar' ? g.alt_ar : loc === 'en' ? g.alt_en : g.alt_fr
  }));
  const similar = (await getProperties())
    .filter((item) => item.slug !== p.slug && item.city === p.city)
    .slice(0, 3);
  const zones = (await getMarketZones()).map(toZoneMedian);
  const zone =
    zones.find((item) => item.slug === p.neighborhood_slug) ??
    zones.find((item) => item.city.toLowerCase() === p.city.toLowerCase()) ??
    null;

  return (
    <>
      <JsonLd
        data={[
          buildListingJsonLd(p, hood, locale as Locale),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: tCommon('discover'), url: `/${locale}/collection` },
            { name: title, url: `/${locale}/collection/${slug}` }
          ])
        ]}
      />
      <ViewBeacon slug={slug} />
      <ListingExperience
        property={p}
        title={title}
        description={description}
        images={images.length ? images : [{ src: '/media/editorial/villa-pool-white.jpg', alt: title }]}
        locale={loc}
        similar={similar}
        zoneMedian={zone ? { medianPricePerSqm: zone.medianPricePerSqm, source: zone.source, currency: zone.currency, grossYieldPct: zone.grossYieldPct } : null}
      />
    </>
  );
}
