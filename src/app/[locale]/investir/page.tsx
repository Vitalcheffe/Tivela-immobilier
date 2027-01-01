import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { InvestCalculator } from '@/features/invest/InvestCalculator';
import { INVEST_COPY, type InvestLocale } from '@/features/invest/copy';
import { UniverseHub } from '@/components/search-universe/UniverseHub';
import { JsonLd } from '@/components/ui/JsonLd';
import { absoluteUrl, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';
import { getMarketZoneBySlug, toZoneMedian } from '@/lib/data';

function asLocale(locale: string): InvestLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asLocale(locale);
  if (loc === 'fr') {
    return buildMetadata({
      title: 'Investir au Maroc et aux Émirats | Tivela',
      description: 'Index des pages marché Tivela : pays, villes, communautés et intentions d’achat, avec médianes publiées uniquement.',
      path: '/investir',
      locale: 'fr'
    });
  }
  const copy = INVEST_COPY[loc];
  return buildMetadata({ title: copy.metaTitle, description: copy.metaDescription, path: '/investir', locale: loc });
}

export default async function InvestirPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ zone?: string; price?: string; rent?: string; country?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const loc = asLocale(locale);
  setRequestLocale(loc as Locale);
  const copy = INVEST_COPY[loc];
  const zone = query.zone ? await getMarketZoneBySlug(query.zone) : null;
  const median = zone ? toZoneMedian(zone) : null;
  const price = Number(query.price || 0) || (median ? Math.round(median.medianPricePerSqm * 120) : undefined);
  const rent = Number(query.rent || 0) || undefined;
  const country = query.country === 'AE' || median?.country === 'AE' ? 'AE' : 'MA';

  const calculator = (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: copy.metaTitle,
            description: copy.metaDescription,
            url: absoluteUrl(localePath(loc, '/investir')),
            inLanguage: loc,
            applicationCategory: 'FinanceApplication'
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Tivela', item: absoluteUrl(localePath(loc)) },
              { '@type': 'ListItem', position: 2, name: copy.eyebrow, item: absoluteUrl(localePath(loc, '/investir')) }
            ]
          }
        ]}
      />
      <div className="bg-[#FAF9F6] px-4 py-10 md:px-8 md:py-14">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            {copy.title} <em className="font-editorial">{copy.accent}</em>
          </h1>
          <p className="mt-3 max-w-2xl text-[#5C5852]">{copy.lead}</p>
          <div className="mt-8">
            <InvestCalculator
              locale={loc}
              initial={{
                country,
                price: price ?? undefined,
                monthlyRentLong: rent,
                tanger: median?.city === 'tanger'
              }}
            />
          </div>
        </div>
      </div>
    </>
  );

  if (loc !== 'fr') return calculator;
  if (query.zone || query.price || query.rent || query.country) return calculator;
  return <UniverseHub lang="fr" />;
}
