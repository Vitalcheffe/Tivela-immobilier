import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CollectionView } from '@/components/collection/CollectionView';
import { COLLECTION_COPY, type CollectionLocale } from '@/components/collection/copy';
import { getMarketZones, getNeighborhoods, getProperties, toZoneMedian } from '@/lib/data';
import { defaultMoroccoZone } from '@/components/arguments/zone-defaults';
import { buildMetadata, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as CollectionLocale;
  const copy = COLLECTION_COPY[loc];
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/collection',
    locale: loc as Locale
  });
}

export default async function CollectionPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const rawSearch = await searchParams;
  const initialQuery = new URLSearchParams();
  for (const [key, value] of Object.entries(rawSearch)) {
    if (typeof value === 'string') initialQuery.set(key, value);
  }
  setRequestLocale(locale as Locale);
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as CollectionLocale;
  const copy = COLLECTION_COPY[loc];

  const [properties, neighborhoods, zones] = await Promise.all([getProperties(), getNeighborhoods(), getMarketZones()]);
  const emptyZone = defaultMoroccoZone(zones.map(toZoneMedian));
  const zoneRefs = zones.map(toZoneMedian).map((zone) => ({
    slug: zone.slug,
    city: zone.city,
    country: zone.country,
    name: zone.name,
    cityLabel: zone.cityLabel,
    medianPricePerSqm: zone.medianPricePerSqm,
    currency: zone.currency,
    grossYieldPct: zone.grossYieldPct,
    lat: zone.lat,
    lng: zone.lng
  }));
  const hoods = neighborhoods.map((n) => ({
    slug: n.slug,
    city: n.city,
    name_fr: n.name_fr,
    name_en: n.name_en,
    name_ar: n.name_ar
  }));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: copy.titleLead, url: `/${locale}/collection` }
          ])
        ]}
      />
      <div className="bg-[#FAF9F6] px-4 pt-10 text-[#111111] md:px-8 md:pt-14">
        <div className="mx-auto max-w-[1240px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            {copy.titleLead} <em className="font-editorial">{copy.titleAccent}</em>
          </h1>
        </div>
      </div>
      <CollectionView properties={properties} neighborhoods={hoods} zones={zoneRefs} emptyZone={emptyZone} initialQuery={initialQuery.toString()} />
    </>
  );
}
