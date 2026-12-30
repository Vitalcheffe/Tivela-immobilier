import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { PersonaStrip } from '@/components/home/PersonaStrip';
import { InsightsSplit } from '@/components/home/InsightsSplit';
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel';
import { DreamHouse } from '@/components/home/DreamHouse';
import { BentoGrid } from '@/components/home/BentoGrid';
import { getFeaturedProperties, getMarketZones, getNeighborhoods, getProperties, toZoneMedian, zoneNameOf } from '@/lib/data';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const [featured, neighborhoods, all, marketZones] = await Promise.all([
    getFeaturedProperties(),
    getNeighborhoods(),
    getProperties(),
    getMarketZones()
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
  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <Hero neighborhoods={neighborhoods} zones={zones} listingCount={all.length} />
      <PersonaStrip />
      <InsightsSplit zones={zones} />
      <FeaturedCarousel properties={carousel} />
      <DreamHouse />
      <BentoGrid />
    </>
  );
}
