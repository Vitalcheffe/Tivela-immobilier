import type { Metadata } from 'next';
import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { CollectionView } from '@/components/collection/CollectionView';
import { CollectionSkeleton } from '@/components/skeletons/PublicSkeletons';
import { COLLECTION_COPY, type CollectionLocale } from '@/components/collection/copy';
import { dbZonesToRefs } from '@/components/collection/catalog';
import { getAgencies, getMarketZones, getProperties } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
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
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as CollectionLocale;
  const copy = COLLECTION_COPY[loc];

  const [properties, marketZones, agencies] = await Promise.all([getProperties(), getMarketZones(), getAgencies()]);
  const zones = dbZonesToRefs(marketZones);
  // Aucun champ de mapping agence → slug de collection n'existe en base
  // aujourd'hui : quand il existera, la dérivation des slugs vérifiés se fera
  // ici depuis `agencies`. D'ici là, le badge ne s'affiche jamais à tort.
  void agencies;
  const verifiedSlugs: string[] = [];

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
      <Suspense fallback={<CollectionSkeleton />}>
        <CollectionView properties={properties} zones={zones} verifiedSlugs={verifiedSlugs} />
      </Suspense>
    </>
  );
}
