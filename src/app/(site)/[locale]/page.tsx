import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { PersonaStrip } from '@/components/home/PersonaStrip';
import { InsightsSplit } from '@/components/home/InsightsSplit';
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel';
import { OffPlanStrip } from '@/components/home/OffPlanStrip';
import { LaunchClose } from '@/components/home/LaunchClose';
import { getDeveloperProjects, getFeaturedProperties, getMarketZones, getNeighborhoods, getProperties, toZoneMedian, zoneNameOf } from '@/lib/data';
import { toOffPlanProgramme } from '@/lib/programmes';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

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
  const zones = marketZones.map(toZoneMedian).map((zone) => ({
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
      <Hero neighborhoods={neighborhoods} zones={zones} listingCount={all.length} programmeCount={programmes.length} />
      <OffPlanStrip programmes={programmes} />
      <InsightsSplit zones={zones} />
      <FeaturedCarousel properties={carousel} />
      <PersonaStrip />
      <LaunchClose />
    </>
  );
}
