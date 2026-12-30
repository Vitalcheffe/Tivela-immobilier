import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { PersonaStrip } from '@/components/home/PersonaStrip';
import { InsightsSplit } from '@/components/home/InsightsSplit';
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel';
import { DreamHouse } from '@/components/home/DreamHouse';
import { BentoGrid } from '@/components/home/BentoGrid';
import { getFeaturedProperties, getNeighborhoods, getProperties, isSampleCatalog } from '@/lib/data';
import { SampleBanner } from '@/components/ui/SampleBanner';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  const [featured, neighborhoods, all] = await Promise.all([
    getFeaturedProperties(),
    getNeighborhoods(),
    getProperties()
  ]);
  const carousel = (featured.length >= 3 ? featured : all).slice(0, 8);
  const sample = loc === 'ar'
    ? 'كتالوج تجريبي — بيانات نموذجية موسومة بوضوح.'
    : loc === 'en'
      ? 'Demo catalog — sample data, clearly labeled.'
      : 'Catalogue de démonstration — données d’exemple clairement identifiées.';

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <Hero neighborhoods={neighborhoods} />
      <PersonaStrip />
      <SampleBanner show={isSampleCatalog()} label={sample} />
      <InsightsSplit />
      <FeaturedCarousel properties={carousel} />
      <DreamHouse />
      <BentoGrid />
    </>
  );
}
