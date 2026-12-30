import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import {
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
import { Link } from '@/i18n/navigation';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { getIpaiAnchor, getNationalIpai } from '@/data/ipai-anchors';
import { formatNumber } from '@/lib/currency';
import { MarketZoneExperience } from './MarketZoneExperience';
import { ZoneExploreLinks } from './ZoneExploreLinks';
import { buildZoneDatasetJsonLd, zoneFaqs, zoneNetYield } from './zone-jsonld';

export const dynamicParams = true;

export async function generateStaticParams() {
  const zones = await getMarketZones();
  return ['fr', 'en', 'ar'].flatMap((locale) => zones.map((z) => ({ locale, city: z.city, zone: z.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; city: string; zone: string }>;
}): Promise<Metadata> {
  const { locale, city, zone } = await params;
  const row = await getMarketZoneBySlug(zone);
  if (!row || row.city !== city) return {};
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
      ? `${name}, ${cityName}: median ${formatNumber(z.medianPricePerSqm, 'en')} ${unit}.`
      : `${name}, ${cityName} : médiane ${formatNumber(z.medianPricePerSqm, 'fr')} ${unit}.`;
  return buildMetadata({ title, description: description.slice(0, 160), path: zonePathOf(z), locale: loc });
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
  const row = await getMarketZoneBySlug(zone);
  if (!row || row.city !== city) notFound();
  const z = toZoneMedian(row);
  const all = await getMarketZones();
  const name = zoneNameOf(z, loc);
  const cityName = zoneCityNameOf(z, loc);
  const unit = z.currency === 'MAD' ? 'MAD/m²' : 'AED/m²';
  const nearby = nearbyZonesOf(row, all).map(toZoneMedian);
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
            { name, url: `/${locale}${zonePathOf(z)}` }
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
        showBand={Math.abs(p25 - z.medianPricePerSqm * 0.85) > 2 || Math.abs(p75 - z.medianPricePerSqm * 1.15) > 2}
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
        heroImage={z.country === 'AE' ? '/media/editorial/dubai-marina.jpg' : '/media/editorial/villa-lumen.jpg'}
      />
      <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
        <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
          <p className="text-sm text-[#5C5852]">{loc === 'en' ? 'Indicative figures, not an official valuation.' : loc === 'ar' ? 'أرقام استرشادية وليست تقييماً رسمياً.' : 'Chiffres indicatifs, pas une valorisation officielle.'}</p>
          <p className="mt-3 text-sm">
            {loc === 'en' ? 'Source' : 'Source'} · {row.source ?? (loc === 'en' ? 'Source not stated on this row' : 'Source non précisée sur cette ligne')}
          </p>
          <p className="mt-2 text-sm">
            {loc === 'en' ? 'Sample' : 'Échantillon'} · {z.sampleCount}
          </p>
          <form className="mt-4 flex flex-wrap items-end gap-3" action={`/${locale}${zonePathOf(z)}`}>
            <label className="text-sm">
              <span className="text-[#5C5852]">{loc === 'en' ? 'Budget' : 'Budget'} ({z.currency})</span>
              <input name="budget" type="number" defaultValue={Math.round(z.medianPricePerSqm * 100)} className="mt-1 block rounded-full border border-[#E7E3DC] px-3 py-2" />
            </label>
            <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">{loc === 'en' ? 'See area' : 'Voir la surface'}</button>
          </form>
          {queryBudget > 0 && z.medianPricePerSqm > 0 ? (
            <p className="mt-3 text-sm">
              {loc === 'en' ? 'About' : 'Environ'} {Math.round(queryBudget / z.medianPricePerSqm)} m² {loc === 'en' ? 'at the indicative median, before fees.' : 'à la médiane indicative, avant frais.'}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link href={`/marche/comparer?a=${z.slug}`} className="underline">{loc === 'en' ? 'Compare' : 'Comparer'}</Link>
            <Link href={`/simulateur?tab=cout&zone=${z.slug}`} className="underline">{loc === 'en' ? 'True cost' : 'Coût réel'}</Link>
            <Link href="/match" className="underline">Match</Link>
          </div>
        </div>
      </section>
      <ZoneExploreLinks locale={loc} city={z.city} zone={z.slug} />
    </>
  );
}
