import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import {
  getDeveloperProjects,
  getMarketZoneBySlug,
  getMarketZones,
  getProperties,
  nearbyZonesOf,
  toZoneMedian,
  zoneCityNameOf,
  zoneNameOf,
  zonePathOf
} from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd, faqJsonLd, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { getIpaiAnchor, getNationalIpai } from '@/data/ipai-anchors';
import { formatNumber } from '@/lib/currency';
import { MarketZoneExperience } from './MarketZoneExperience';
import { ZoneExploreLinks } from './ZoneExploreLinks';
import { EvidencePanel } from '@/components/arguments/EvidencePanel';
import { BudgetAcrossMarkets } from '@/components/arguments/BudgetAcrossMarkets';
import { TrueCostReceipt } from '@/components/arguments/TrueCostReceipt';
import { getPublicMarketIntel } from '@/lib/market-intel/public';
import { PublicIntelStats } from '@/components/market/PublicIntelStats';
import { ZoneBudgetCalculator } from '@/components/market/ZoneBudgetCalculator';
import { buildZoneDatasetJsonLd, zoneFaqs } from './zone-jsonld';
import { zoneIndexable } from '@/features/quartiers/indexable';
import { headlineAcquisitionRatePct } from '@/lib/fees/schedule';
import { bandMethodLabel, observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { QuartierEnrichment } from '@/features/quartiers/QuartierEnrichment';
import { getQuartierPois } from '@/features/quartiers/poi';
import { toOffPlanProgramme } from '@/lib/programmes';
import { canonicalCitySlug, findUniversePage } from '@/lib/search-universe/catalog';
import { UniverseRoute } from '@/lib/search-universe/resolve';
import { universeIndexable } from '@/lib/search-universe/indexability';
import { buildUniverseMetadata, withArabicAlternate } from '@/lib/search-universe/metadata';
import { universePages } from '@/lib/search-universe/catalog';

export const dynamicParams = true;

export async function generateStaticParams() {
  const zones = await getMarketZones();
  const live = ['fr', 'en', 'ar'].flatMap((locale) => zones.map((z) => ({ locale, city: z.city, zone: z.slug })));
  const extra = universePages()
    .filter((page) => page.template === 'community')
    .map((page) => {
      const parts = page.slug.split('/').filter(Boolean);
      return { locale: parts[0], city: parts[2], zone: parts[3] };
    });
  return [...live, ...extra];
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; city: string; zone: string }>;
}): Promise<Metadata> {
  const { locale, city, zone } = await params;
  const universe = findUniversePage(locale, `/marche/${city}/${zone}`);
  const row = await getMarketZoneBySlug(zone);
  const cityMatches = row && (row.city === city || row.city === canonicalCitySlug(city));
  if (universe && (!row || !cityMatches)) {
    const zones = await getMarketZones();
    return buildUniverseMetadata(universe, universeIndexable(universe, zones));
  }
  if (!row) notFound();
  if (!(row.city === city || row.city === canonicalCitySlug(city))) notFound();
  if (universe && (locale === 'fr' || locale === 'en')) {
    const zones = await getMarketZones();
    const metadata = buildUniverseMetadata(universe, universeIndexable(universe, zones) && zoneIndexable(row));
    return withArabicAlternate(metadata, `/ar${zonePathOf(toZoneMedian(row))}`);
  }
  const z = toZoneMedian(row);
  const loc = locale as Locale;
  const name = zoneNameOf(z, loc);
  const cityName = zoneCityNameOf(z, loc);
  const unit = z.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const title =
    loc === 'en'
      ? `${name} prices & yield — ${cityName} | Tivela`
      : loc === 'ar'
        ? `أسعار وعائد ${name} — ${cityName} | Tivela`
        : `Prix & rendement ${name} — ${cityName} | Tivela`;
  const description =
    loc === 'en'
      ? `${name}, ${cityName}: indicative median ${formatNumber(z.medianPricePerSqm, 'en')} ${unit}.${z.country === 'MA' ? ' No linked source listings.' : ''}`
      : loc === 'ar'
        ? `${name}، ${cityName}: وسيط استرشادي ${formatNumber(z.medianPricePerSqm, 'ar')} ${unit}.`
        : `${name}, ${cityName} : médiane indicative ${formatNumber(z.medianPricePerSqm, 'fr')} ${unit}.${z.country === 'MA' ? ' Sans annonces sources liées.' : ''}`;
  return buildMetadata({
    title,
    description: description.slice(0, 160),
    path: zonePathOf(z),
    locale: loc,
    index: zoneIndexable(row)
  });
}

export default async function MarketZonePage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string; city: string; zone: string }>;
  searchParams: Promise<{ budget?: string }>;
}) {
  const { locale, city, zone } = await params;
  const queryBudget = Number((await searchParams).budget || 0);
  setRequestLocale(locale as Locale);
  const loc = locale as Locale;
  const universe = findUniversePage(locale, `/marche/${city}/${zone}`);
  const row = await getMarketZoneBySlug(zone);
  const cityMatches = row && (row.city === city || row.city === canonicalCitySlug(city));
  if (universe && (!row || !cityMatches)) {
    return <UniverseRoute locale={locale} path={`/marche/${city}/${zone}`} />;
  }
  if (!row) notFound();
  if (!(row.city === city || row.city === canonicalCitySlug(city))) notFound();
  const z = toZoneMedian(row);
  const all = await getMarketZones();
  const name = zoneNameOf(z, loc);
  const cityName = zoneCityNameOf(z, loc);
  const unit = z.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const nearby = nearbyZonesOf(row, all).map(toZoneMedian);
  const props = (await getProperties()).filter((p) => p.neighborhood_slug === z.slug);
  const ipai = z.country === 'MA' ? getIpaiAnchor(z.city) : null;
  const national = getNationalIpai();
  const acquisition = headlineAcquisitionRatePct(z.country, z.city);
  const faqs = zoneFaqs(loc, z);
  const p25 = z.p25PricePerSqm;
  const p75 = z.p75PricePerSqm;
  const span = Math.max(1, p75 - p25);
  const medianPos = Math.min(100, Math.max(0, ((z.medianPricePerSqm - p25) / span) * 100));
  const defaultType = z.assetClass === 'land' ? 'terrain' : z.assetClass === 'villa' ? 'villa' : 'apartment';
  const marketTitle = loc === 'ar' ? 'السوق' : loc === 'en' ? 'Market' : 'Marché';
  const intel = await getPublicMarketIntel(z.city);
  const programmes = (await getDeveloperProjects())
    .map(toOffPlanProgramme)
    .filter((programme) => programme.city === z.city && (programme.zone === z.slug || programme.zone == null));
  const pois = await getQuartierPois(z.city, z.slug, z.lat, z.lng);

  return (
    <>
      <JsonLd
        data={[
          realEstateAgentJsonLd(),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: marketTitle, url: `/${locale}/marche` },
            { name: cityName, url: `/${locale}/marche` },
            { name, url: `/${locale}${zonePathOf(z)}` }
          ]),
          buildZoneDatasetJsonLd(loc, z),
          faqJsonLd(faqs)
        ]}
      />
      <MarketZoneExperience
        locale={loc}
        name={name}
        cityName={cityName}
        description={z.description[loc]}
        unit={unit}
        median={z.medianPricePerSqm}
        p25={p25}
        p75={p75}
        showBand={p25 > 0 && p75 > 0}
        medianPos={medianPos}
        grossYield={z.grossYieldPct}
        yoyDelta={z.yoyDeltaPct}
        sampleCount={z.sampleCount}
        confidence={z.confidence}
        acquisition={acquisition}
        country={z.country}
        ipai={
          ipai
            ? {
                bulletin: ipai.bulletin,
                period: ipai.period,
                indexGlobal: ipai.indexGlobal,
                qoqPct: ipai.qoqPct,
                yoyPct: ipai.yoyPct,
                apartmentQoqPct: ipai.apartmentQoqPct,
                villaQoqPct: ipai.villaQoqPct,
                landQoqPct: ipai.landQoqPct
              }
            : null
        }
        nationalIndex={national.indexGlobal}
        properties={props}
        faqs={faqs}
        nearby={nearby.map((n) => ({
          slug: n.slug,
          href: zonePathOf(n),
          cityName: zoneCityNameOf(n, loc),
          name: zoneNameOf(n, loc),
          median: n.medianPricePerSqm,
          currency: n.currency
        }))}
        defaultCity={z.city}
        defaultZone={z.slug}
        defaultType={defaultType}
        defaultSurface={z.assetClass === 'land' ? 700 : z.assetClass === 'villa' ? 380 : 120}
        heroImage="/media/editorial/villa-lumen.jpg"
      />
      <EvidencePanel locale={loc === 'en' || loc === 'ar' ? loc : 'fr'} zones={all.map(toZoneMedian)} initialSlug={z.slug} />
      <BudgetAcrossMarkets locale={loc === 'en' || loc === 'ar' ? loc : 'fr'} zones={all.map(toZoneMedian)} />
      <TrueCostReceipt
        locale={loc === 'en' || loc === 'ar' ? loc : 'fr'}
        initialMa={z.country === 'MA' ? Math.round(z.medianPricePerSqm * 120) : 2_500_000}
        initialAe={z.country === 'AE' ? Math.round(z.medianPricePerSqm * 100) : 1_800_000}
      />
      <ZoneBudgetCalculator
        locale={loc === 'en' || loc === 'ar' ? loc : 'fr'}
        slug={z.slug}
        medianPricePerSqm={z.medianPricePerSqm}
        currency={z.currency}
        sampleCount={z.sampleCount}
        source={zoneSourceLabel(row, loc === 'en' || loc === 'ar' ? loc : 'fr')}
        observation={observationWindowLabel(row, loc === 'en' || loc === 'ar' ? loc : 'fr')}
        bandNote={bandMethodLabel(row, loc === 'en' || loc === 'ar' ? loc : 'fr')}
        initialBudget={queryBudget}
      />
      <PublicIntelStats locale={loc} rows={intel} />
      <QuartierEnrichment
        locale={loc}
        city={z.city}
        zone={z.slug}
        listings={props}
        programmes={programmes.filter((programme) => programme.zone === z.slug)}
        pois={pois}
        sampleCount={z.sampleCount}
        currency={z.currency}
        median={z.medianPricePerSqm}
      />
      <ZoneExploreLinks locale={loc} city={z.city} zone={z.slug} />
    </>
  );
}
