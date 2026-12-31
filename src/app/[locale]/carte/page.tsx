import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { CarteExperience } from '@/components/map/CarteExperience';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { availablePeriods } from '@/features/market-data/heat';
import { getListingPriceCells, getMarketIntelRows, getPriceSnapshots } from '@/features/market-data/load';
import { COPY } from '@/components/map/copy';
import { JsonLd } from '@/components/ui/JsonLd';
import { buildMetadata, localePath } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';
import type { CarteLocale } from '@/components/map/zones';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (routing.locales.includes(locale as Locale) ? locale : 'fr') as CarteLocale;
  const copy = COPY[loc];
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/carte',
    locale: loc
  });
}

export default async function CartePage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    hub?: string;
    zone?: string;
    region?: string;
    a?: string;
    b?: string;
    budget?: string;
    currency?: string;
  }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const loc = (routing.locales.includes(locale as Locale) ? locale : 'fr') as CarteLocale;
  setRequestLocale(loc);
  const copy = COPY[loc];
  const zones = (await getMarketZones()).map(toZoneMedian);
  const [listings, intel, snapshots] = await Promise.all([getListingPriceCells(), getMarketIntelRows(), getPriceSnapshots()]);
  const periods = availablePeriods(snapshots, intel);

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: copy.metaTitle,
            description: copy.metaDescription,
            inLanguage: loc,
            url: localePath(loc, '/carte')
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Tivela', item: localePath(loc) },
              { '@type': 'ListItem', position: 2, name: copy.explorerTitle, item: localePath(loc, '/carte') }
            ]
          }
        ]}
      />
      <CarteExperience
        locale={loc}
        zones={zones}
        initialHub={query.hub}
        initialZone={query.zone ?? query.a}
        initialRegion={query.region}
        initialA={query.a}
        initialB={query.b}
        initialBudget={query.budget}
        initialCurrency={query.currency}
        listings={listings}
        intel={intel}
        snapshots={snapshots}
        periods={periods}
      />
    </>
  );
}
