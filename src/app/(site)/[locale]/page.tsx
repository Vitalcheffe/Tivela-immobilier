import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { PersonaStrip } from '@/components/home/PersonaStrip';
import { InsightsSplit } from '@/components/home/InsightsSplit';
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel';
import { DreamHouse } from '@/components/home/DreamHouse';
import { BentoGrid } from '@/components/home/BentoGrid';
import { CorridorCompare } from '@/components/home/CorridorCompare';
import { BudgetBuy } from '@/components/home/BudgetBuy';
import { IntentStrip } from '@/components/home/IntentStrip';
import { MreJourney } from '@/components/home/MreJourney';
import { EmiratesStrip } from '@/components/home/EmiratesStrip';
import { CinematicStory } from '@/components/home/CinematicStory';
import { MarketIntelligence } from '@/components/home/MarketIntelligence';
import { InvestmentExplorer } from '@/components/home/InvestmentExplorer';
import {
  getFeaturedProperties,
  getMarketSnapshots,
  getMarketZones,
  getNeighborhoods,
  getProperties,
  toZoneMedian
} from '@/lib/data';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const [featured, neighborhoods, all, snapshots, marketZones] = await Promise.all([
    getFeaturedProperties(),
    getNeighborhoods(),
    getProperties(),
    getMarketSnapshots(),
    getMarketZones()
  ]);
  const zones = marketZones.map(toZoneMedian);
  const carousel = (featured.length >= 3 ? featured : all).slice(0, 8);
  const zoneCount = zones.length;
  const hubCount = new Set(zones.map((zone) => zone.country)).size;

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <Hero neighborhoods={neighborhoods} zones={zones} />
      <CinematicStory zones={zones} />
      <IntentStrip />
      <CorridorCompare zones={zones} />
      <EmiratesStrip />
      <InvestmentExplorer zones={zones} />
      <MarketIntelligence zones={zones} />
      <BudgetBuy zones={zones} />
      <PersonaStrip />
      <InsightsSplit snapshots={snapshots} zones={zones} />
      <FeaturedCarousel properties={carousel} zones={zones} />
      <MreJourney />
      <DreamHouse />
      <BentoGrid featured={all} zoneCount={zoneCount} hubCount={hubCount} />
    </>
  );
}
