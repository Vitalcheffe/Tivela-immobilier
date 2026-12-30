import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { CarteExperience } from '@/components/map/CarteExperience';
import { COPY } from '@/components/map/copy';
import { resolveAtlasZones } from '@/components/map/atlas-catalog';
import { JsonLd } from '@/components/ui/JsonLd';
import { getMarketZones, getProperties } from '@/lib/data';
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
    a?: string;
    b?: string;
    budget?: string;
    hub?: string;
    region?: string;
    zone?: string;
    intent?: string;
    type?: string;
    selected?: string;
    currency?: string;
  }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const loc = (routing.locales.includes(locale as Locale) ? locale : 'fr') as CarteLocale;
  setRequestLocale(loc);
  const copy = COPY[loc];
  const [{ zones }, listings] = await Promise.all([
    getMarketZones().then((rows) => resolveAtlasZones(rows)),
    getProperties()
  ]);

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
        listings={listings}
        initialA={query.a}
        initialB={query.b}
        initialBudget={query.budget}
        initialHub={query.hub}
        initialRegion={query.region}
        initialZone={query.zone}
        initialIntent={query.intent}
        initialType={query.type}
        initialSelected={query.selected}
        initialCurrency={query.currency}
      />
    </>
  );
}
