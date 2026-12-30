import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { RealEstateSimulator } from '@/components/simulator/RealEstateSimulator';
import { TrueCostCompare } from '@/components/simulator/TrueCostCompare';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { SIMULATOR_COPY } from '@/components/simulator/copy';
import { parseTab, type SimulatorLocale } from '@/components/simulator/calc';
import { JsonLd } from '@/components/ui/JsonLd';
import { absoluteUrl, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

function asSimulatorLocale(locale: string): SimulatorLocale {
  return routing.locales.includes(locale as Locale) ? (locale as SimulatorLocale) : 'fr';
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc = asSimulatorLocale(locale);
  const copy = SIMULATOR_COPY[loc];
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/simulateur',
    locale: loc
  });
}

export default async function SimulateurPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; zone?: string; budget?: string; currency?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const loc = asSimulatorLocale(locale);
  setRequestLocale(loc);
  const copy = SIMULATOR_COPY[loc];
  const url = absoluteUrl(localePath(loc, '/simulateur'));

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: copy.metaTitle,
            description: copy.metaDescription,
            url,
            inLanguage: loc,
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'Web',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'MAD'
            },
            publisher: {
              '@type': 'Organization',
              name: 'Tivela Immobilier'
            }
          },
          buildFaqJsonLd(copy.faq.map((item) => ({ question: item.q, answer: item.a }))),
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Tivela', item: absoluteUrl(localePath(loc)) },
              { '@type': 'ListItem', position: 2, name: copy.eyebrow, item: url }
            ]
          }
        ]}
      />
      <RealEstateSimulator locale={loc} initialTab={parseTab(query.tab)} />
      <TrueCostCompare
        locale={loc}
        zones={(await getMarketZones()).map(toZoneMedian)}
        initialZone={query.zone}
        initialBudget={query.budget ? Number(query.budget) : undefined}
        initialCurrency={query.currency}
      />
    </>
  );
}
