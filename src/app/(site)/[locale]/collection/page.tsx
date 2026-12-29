import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CollectionView } from '@/components/collection/CollectionView';
import { getNeighborhoods, getProperties, isSampleCatalog } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { SampleBanner } from '@/components/ui/SampleBanner';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'collection' });
  return buildMetadata({
    title: `${t('title')} — Tivela Immobilier`,
    description: t('subtitle'),
    path: '/collection',
    locale: locale as Locale
  });
}

export default async function CollectionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: 'collection' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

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
            { name: t('title'), url: `/${locale}/collection` }
          ])
        ]}
      />
      <SampleBanner show={isSampleCatalog()} label={tCommon('sampleBanner')} />
      <header className="bg-white border-b border-line">
        <div className="max-w-[1600px] mx-auto px-4 py-5">
          <h1 className="font-display text-2xl md:text-3xl font-bold">{t('title')}</h1>
          <p className="mt-1 text-sm text-muted">{t('subtitle')}</p>
        </div>
      </header>
      <Suspense fallback={<div className="px-4 py-16 text-sm text-muted">…</div>}>
        <CollectionView properties={properties} neighborhoods={hoods} />
      </Suspense>
    </>
  );
}
