import { setRequestLocale } from 'next-intl/server';
import { HomeHero } from '@/components/home/HomeHero';
import { HomeAdvisor, HomeCities, HomeExplore, HomeMarkets, HomeProfessionals } from '@/components/home/HomeEssentials';
import { OffPlanStrip } from '@/components/home/OffPlanStrip';
import { getDeveloperProjects, getMarketZones, toZoneMedian, zoneNameOf } from '@/lib/data';
import { toOffPlanProgramme } from '@/lib/programmes';
import { resolveHeroClip } from '@/lib/home/hero-clips';
import { getSiteSetting } from '@/lib/site-settings';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';

export const revalidate = 600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const [marketZones, projects, heroSetting] = await Promise.all([getMarketZones(), getDeveloperProjects(), getSiteSetting('home.hero')]);
  const zoneMedians = marketZones.map(toZoneMedian);
  const zones = zoneMedians.map((zone) => ({
    slug: zone.slug,
    city: zone.city,
    name: zoneNameOf(zone, loc),
    currency: zone.currency,
    medianPricePerSqm: zone.medianPricePerSqm,
    grossYieldPct: zone.grossYieldPct
  }));
  const programmes = projects.map(toOffPlanProgramme);
  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <div id="main">
        <HomeHero locale={loc} clip={resolveHeroClip(heroSetting)} zones={zones} />
        <HomeMarkets locale={loc} zones={zoneMedians} />
        <HomeExplore locale={loc} />
        <OffPlanStrip programmes={programmes} />
        <HomeAdvisor locale={loc} />
        <HomeCities locale={loc} />
        <HomeProfessionals locale={loc} />
      </div>
    </>
  );
}
