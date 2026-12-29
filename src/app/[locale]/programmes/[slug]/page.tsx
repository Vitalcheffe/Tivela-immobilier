import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { DevelopmentDetail } from '@/components/developments/DevelopmentDetail';
import { DETAIL_COPY } from '@/components/developments/copy';
import { JsonLd } from '@/components/ui/JsonLd';
import {
  asDevLocale,
  developments,
  getDevelopmentBySlug,
  loc,
  nativeCurrency,
  startingPriceNative
} from '@/data/developments';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

export const dynamicParams = true;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => developments.map((development) => ({ locale, slug: development.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const development = getDevelopmentBySlug(slug);
  const locKey = asDevLocale(locale);
  if (!development) {
    return {
      title: DETAIL_COPY[locKey].missing,
      robots: { index: false, follow: true }
    };
  }
  const name = loc(locKey, development.name);
  const place = loc(locKey, development.neighborhood);
  return buildMetadata({
    title: `${name} — ${place} | Tivela`,
    description: loc(locKey, development.tagline).slice(0, 155),
    path: `/programmes/${slug}`,
    locale: locKey as Locale,
    ogImage: development.gallery[0]?.src
  });
}

export default async function ProgrammeDetailPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const development = getDevelopmentBySlug(slug);
  const t = DETAIL_COPY[locKey];

  if (!development) notFound();

  const name = loc(locKey, development.name);
  const url = absoluteUrl(localePath(locKey, `/programmes/${slug}`));
  const currency = nativeCurrency(development.market);

  const residence = {
    '@context': 'https://schema.org',
    '@type': 'Residence',
    name,
    description: loc(locKey, development.description),
    url,
    image: development.gallery.map((image) => absoluteUrl(image.src)),
    address: {
      '@type': 'PostalAddress',
      addressLocality: loc(locKey, development.city),
      addressRegion: loc(locKey, development.neighborhood),
      addressCountry: development.market
    },
    numberOfRooms: development.bedroomsMax,
    floorSize: {
      '@type': 'QuantitativeValue',
      minValue: development.surfaceMin,
      maxValue: development.surfaceMax,
      unitCode: 'MTK'
    },
    makesOffer: {
      '@type': 'Offer',
      price: startingPriceNative(development),
      priceCurrency: currency,
      availability: 'https://schema.org/PreOrder',
      availableAtOrFrom: {
        '@type': 'Place',
        name: loc(locKey, development.neighborhood)
      }
    }
  };

  return (
    <>
      <JsonLd
        data={[
          residence,
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: t.crumbs, url: localePath(locKey, '/programmes') },
            { name, url: localePath(locKey, `/programmes/${slug}`) }
          ])
        ]}
      />
      <DevelopmentDetail locale={locKey} development={development} />
    </>
  );
}
