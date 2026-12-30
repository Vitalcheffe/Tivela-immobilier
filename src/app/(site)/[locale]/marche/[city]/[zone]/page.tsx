import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { getProperties } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd, faqJsonLd, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { MARKET_ZONES, getMarketZone, getNearbyZones, zoneCityName, zoneName, zonePath } from '@/data/zones';
import { getIpaiAnchor, getNationalIpai } from '@/data/ipai-anchors';
import { formatNumber } from '@/lib/currency';
import { MarketZoneExperience } from './MarketZoneExperience';
import { ZoneExploreLinks } from './ZoneExploreLinks';
import { buildZoneDatasetJsonLd, zoneFaqs, zoneNetYield } from './zone-jsonld';

const LOCALES = ['fr', 'en', 'ar'] as const;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => MARKET_ZONES.map((z) => ({ locale, city: z.city, zone: z.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; city: string; zone: string }>;
}): Promise<Metadata> {
  const { locale, city, zone } = await params;
  const z = getMarketZone(city, zone);
  if (!z) return {};
  const loc = locale as Locale;
  const name = zoneName(z, loc);
  const cityName = zoneCityName(z, loc);
  const unit = z.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const title =
    loc === 'en'
      ? `${name} prices & yield — ${cityName} | Tivela`
      : loc === 'ar'
        ? `أسعار وعائد ${name} — ${cityName} | Tivela`
        : `Prix & rendement ${name} — ${cityName} | Tivela`;
  const description =
    loc === 'en'
      ? `${name}, ${cityName}: median ${formatNumber(z.medianPricePerSqm, 'en')} ${unit}, P25–P75 range, gross and net yield. Tivela market guide for Morocco and the United Arab Emirates.`
      : loc === 'ar'
        ? `${name}، ${cityName}: الوسيط ${z.medianPricePerSqm} ${unit}، نطاق الربيع، العائد الإجمالي والصافي. دليل سوق Tivela للمغرب والإمارات.`
        : `${name}, ${cityName} : médiane ${formatNumber(z.medianPricePerSqm, 'fr')} ${unit}, fourchette P25–P75, rendement brut et net. Guide marché Tivela Maroc & Émirats Arabes Unis.`;
  return buildMetadata({
    title,
    description: description.slice(0, 160),
    path: zonePath(z),
    locale: loc
  });
}

export default async function MarketZonePage({
  params
}: {
  params: Promise<{ locale: string; city: string; zone: string }>;
}) {
  const { locale, city, zone } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as Locale;
  const z = getMarketZone(city, zone);
  if (!z) notFound();

  const name = zoneName(z, loc);
  const cityName = zoneCityName(z, loc);
  const unit = z.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const nearby = getNearbyZones(z);
  const props = (await getProperties()).filter((p) => p.neighborhood_slug === z.slug);
  const ipai = z.country === 'MA' ? getIpaiAnchor(z.city) : null;
  const national = getNationalIpai();
  const acquisition = z.country === 'MA' ? 6.6 : 4.5;
  const holding = z.country === 'MA' ? 18 : 16;
  const netYield = zoneNetYield(z);
  const faqs = zoneFaqs(loc, z, netYield);

  const p25 = z.p25PricePerSqm;
  const p75 = z.p75PricePerSqm;
  const span = Math.max(1, p75 - p25);
  const medianPos = Math.min(100, Math.max(0, ((z.medianPricePerSqm - p25) / span) * 100));
  const defaultType = z.assetClass === 'land' ? 'terrain' : z.assetClass === 'villa' ? 'villa' : 'apartment';
  const marketTitle = loc === 'ar' ? 'السوق' : loc === 'en' ? 'Market' : 'Marché';

  return (
    <>
      <JsonLd
        data={[
          realEstateAgentJsonLd(),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: marketTitle, url: `/${locale}/marche` },
            { name: cityName, url: `/${locale}/marche` },
            { name, url: `/${locale}${zonePath(z)}` }
          ]),
          buildZoneDatasetJsonLd(loc, z, netYield),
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
        medianPos={medianPos}
        grossYield={z.grossYieldPct}
        netYield={netYield}
        yoyDelta={z.yoyDeltaPct}
        sampleCount={z.sampleCount}
        confidence={z.confidence}
        acquisition={acquisition}
        holding={holding}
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
          href: zonePath(n),
          cityName: zoneCityName(n, loc),
          name: zoneName(n, loc),
          median: n.medianPricePerSqm,
          currency: n.currency
        }))}
        defaultCity={z.city}
        defaultZone={z.slug}
        defaultType={defaultType}
        defaultSurface={z.assetClass === 'land' ? 700 : z.assetClass === 'villa' ? 380 : 120}
        heroImage={z.country === 'AE' ? '/media/editorial/dubai-marina.jpg' : '/media/editorial/villa-lumen.jpg'}
      />
      <ZoneExploreLinks locale={loc} city={z.city} zone={z.slug} />
    </>
  );
}
