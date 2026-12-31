import { setRequestLocale } from 'next-intl/server';
import dynamic from 'next/dynamic';
import { Hero } from '@/components/home/Hero';
import { HeroPoster } from '@/components/home/HeroPoster';
import { InsightsSplit } from '@/components/home/InsightsSplit';
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel';
import { OffPlanStrip } from '@/components/home/OffPlanStrip';
import { LaunchClose } from '@/components/home/LaunchClose';
import { HomeMarketMapGate } from '@/components/home/HomeMarketMapGate';
import { HomeCitiesGuides } from '@/components/home/HomeCitiesGuides';
import { HomeArguments } from '@/components/arguments/HomeArguments';
import { getDeveloperProjects, getFeaturedProperties, getMarketZones, getNeighborhoods, getProperties, toZoneMedian, zoneNameOf } from '@/lib/data';
import { toOffPlanProgramme } from '@/lib/programmes';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';

const PersonaStrip = dynamic(() => import('@/components/home/PersonaStrip').then((mod) => mod.PersonaStrip));
const HomeRecommendations = dynamic(() =>
  import('@/features/recommendations/HomeRecommendations').then((mod) => mod.HomeRecommendations)
);

export const revalidate = 600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const [featured, neighborhoods, all, marketZones, projects] = await Promise.all([
    getFeaturedProperties(),
    getNeighborhoods(),
    getProperties(),
    getMarketZones(),
    getDeveloperProjects()
  ]);
  const zoneMedians = marketZones.map(toZoneMedian);
  const zones = zoneMedians.map((zone) => ({
    slug: zone.slug,
    city: zone.city,
    name: zoneNameOf(zone, loc),
    currency: zone.currency,
    medianPricePerSqm: zone.medianPricePerSqm,
    grossYieldPct: zone.grossYieldPct
  }));
  const carousel = (featured.length >= 3 ? featured : all).slice(0, 8);
  const programmes = projects.map(toOffPlanProgramme);
  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <div className="relative">
        <HeroPoster locale={loc} />
        <Hero locale={loc} neighborhoods={neighborhoods} zones={zones} listingCount={all.length} programmeCount={programmes.length} />
      </div>
      <HomeArguments locale={loc} zones={zoneMedians} />
      <HomeMarketMapGate zones={zoneMedians} />
      <HomeCitiesGuides locale={loc} zones={zoneMedians} />
      <OffPlanStrip programmes={programmes} />
      <InsightsSplit zones={zones} />
      <FeaturedCarousel properties={carousel} />
      <HomeRecommendations locale={loc} />
      <PersonaStrip />
      <LaunchClose />
    </>
  );
}
