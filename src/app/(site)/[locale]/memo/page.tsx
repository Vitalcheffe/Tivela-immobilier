import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { MemoExperience } from '@/components/memo/MemoExperience';
import { memoZonesFromDb } from '@/components/memo/zones';
import { memoCopy, type MemoLocale } from '@/components/memo/copy';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { absoluteUrl, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

function asMemoLocale(locale: string): MemoLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc = asMemoLocale(locale);
  const copy = memoCopy(loc);
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/memo',
    locale: loc
  });
}

export default async function MemoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asMemoLocale(locale);
  setRequestLocale(loc as Locale);
  const copy = memoCopy(loc);
  const url = absoluteUrl(localePath(loc, '/memo'));
  const allZones = memoZonesFromDb((await getMarketZones()).map(toZoneMedian));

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
      <MemoExperience locale={loc} allZones={allZones} />
    </>
  );
}
