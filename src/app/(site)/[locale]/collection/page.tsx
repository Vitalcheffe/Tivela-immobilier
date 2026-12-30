import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CollectionView } from '@/components/collection/CollectionView';
import { COLLECTION_COPY, type CollectionLocale } from '@/components/collection/copy';
import { getNeighborhoods, getProperties, isSampleCatalog } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { SampleBanner } from '@/components/ui/SampleBanner';
import type { Locale } from '@/i18n/routing';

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

export default async function CollectionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as CollectionLocale;
  const copy = COLLECTION_COPY[loc];

  const [properties, neighborhoods] = await Promise.all([getProperties(), getNeighborhoods()]);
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
      <SampleBanner show={isSampleCatalog()} label={tCommon('sampleBanner')} />
      <Suspense fallback={<div className="px-4 py-16 text-sm text-[#5C5852]">…</div>}>
        <CollectionView properties={properties} neighborhoods={hoods} />
      </Suspense>
    </>
  );
}
