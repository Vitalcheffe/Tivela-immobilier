import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { CompareExperience } from '@/components/market/CompareExperience';
import { getDeveloperProjects, getMarketZones, getProperties, toZoneMedian } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';
import { CompareExtras } from '@/features/market-data/CompareExtras';
import { toOffPlanProgramme } from '@/lib/programmes';
import { BudgetAcrossMarkets } from '@/components/arguments/BudgetAcrossMarkets';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const title = loc === 'en' ? 'Compare market zones' : loc === 'ar' ? 'مقارنة مناطق السوق' : 'Comparer des zones de marché';
  return buildMetadata({ title, description: title, path: '/marche/comparer', locale: loc });
}

export default async function CompareZonesPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ a?: string; b?: string; c?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const zones = (await getMarketZones()).map(toZoneMedian);
  const selected = [query.a, query.b, query.c]
    .map((slug) => zones.find((zone) => zone.slug === slug))
    .filter((zone): zone is (typeof zones)[number] => Boolean(zone));
  const [properties, projects] = await Promise.all([getProperties(), getDeveloperProjects()]);
  const programmes = projects.map(toOffPlanProgramme);
  const listingCounts: Record<string, number> = {};
  const programmeCounts: Record<string, number> = {};
  for (const zone of selected) {
    listingCounts[zone.slug] = properties.filter((property) => property.neighborhood_slug === zone.slug).length;
    programmeCounts[zone.slug] = programmes.filter((programme) => programme.zone === zone.slug).length;
  }
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  return (
    <>
      <BudgetAcrossMarkets locale={loc} zones={zones} />
      <CompareExperience zones={zones} initial={[query.a ?? '', query.b ?? '', query.c ?? '']} />
      <div className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
        <CompareExtras locale={loc} zones={selected} listingCounts={listingCounts} programmeCounts={programmeCounts} />
      </div>
    </>
  );
}
