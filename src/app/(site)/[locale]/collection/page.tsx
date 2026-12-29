import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CollectionView } from '@/components/collection/CollectionView';
import { getNeighborhoods, getProperties } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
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
      <header className="bg-obsidian pt-14 md:pt-20 pb-10">
        <div className="max-w-editorial mx-auto px-5 md:px-8">
          <p className="eyebrow text-brass mb-4">Casablanca ↔ Dubaï</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-alabaster">{t('title')}</h1>
          <p className="mt-4 text-[15px] text-slate max-w-xl">{t('subtitle')}</p>
        </div>
      </header>
      <Suspense fallback={<div className="max-w-editorial mx-auto px-5 md:px-8 py-20 text-slate text-sm">…</div>}>
        <CollectionView properties={properties} neighborhoods={hoods} />
      </Suspense>
    </>
  );
}
