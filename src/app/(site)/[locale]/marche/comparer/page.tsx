import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getMarketZones, toZoneMedian, zoneNameOf, zonePathOf } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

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
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  setRequestLocale(locale);
  const zones = (await getMarketZones()).map(toZoneMedian);
  const picked = [query.a, query.b, query.c]
    .map((slug) => zones.find((zone) => zone.slug === slug))
    .filter((zone): zone is (typeof zones)[number] => Boolean(zone));
  const shown = picked.length >= 2 ? picked : zones.slice(0, 2);
  const maxMedian = Math.max(...shown.map((zone) => zone.medianPricePerSqm), 1);

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight">
        {loc === 'en' ? 'Compare zones' : loc === 'ar' ? 'مقارنة المناطق' : 'Comparer les zones'}
      </h1>
      <form className="mt-6 grid gap-3 md:grid-cols-3">
        {(['a', 'b', 'c'] as const).map((key, index) => (
          <label key={key} className="text-sm">
            <span className="text-[#5C5852]">{loc === 'en' ? 'Zone' : 'Zone'} {index + 1}</span>
            <select name={key} defaultValue={shown[index]?.slug ?? ''} className="mt-1 w-full rounded-full border border-[#E7E3DC] bg-white px-3 py-2">
              <option value="">{loc === 'en' ? 'None' : 'Aucune'}</option>
              {zones.map((zone) => (
                <option key={zone.slug} value={zone.slug}>{zoneNameOf(zone, loc)}</option>
              ))}
            </select>
          </label>
        ))}
        <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white md:col-span-3 md:w-fit">
          {loc === 'en' ? 'Compare' : loc === 'ar' ? 'قارن' : 'Comparer'}
        </button>
      </form>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white p-6 text-sm text-[#5C5852]">
          {loc === 'en' ? 'No market zone is published yet.' : 'Aucune zone de marché n’est encore publiée.'}
        </p>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {shown.map((zone) => (
            <article key={zone.slug} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs text-[#5C5852]">{zone.cityLabel[loc]}</p>
              <h2 className="mt-1 text-xl font-semibold">{zoneNameOf(zone, loc)}</h2>
              <p className="mt-3 text-sm text-[#5C5852]">{loc === 'en' ? 'Indicative median' : 'Médiane indicative'}</p>
              <p className="text-2xl font-semibold tabular-nums">{Math.round(zone.medianPricePerSqm).toLocaleString()} {zone.currency}/m²</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E7E3DC]">
                <div className="h-full bg-[#1d6fd8]" style={{ width: `${(zone.medianPricePerSqm / maxMedian) * 100}%` }} />
              </div>
              {zone.grossYieldPct > 0 ? <p className="mt-3 text-sm">{zone.grossYieldPct.toFixed(1)}% · {loc === 'en' ? 'gross yield' : 'rendement brut'}</p> : null}
              <p className="mt-2 text-xs text-[#5C5852]">{loc === 'en' ? 'Sample' : 'Échantillon'} {zone.sampleCount}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <Link href={zonePathOf(zone)} className="underline">{loc === 'en' ? 'Zone report' : 'Rapport de zone'}</Link>
                <Link href={`/simulateur?tab=cout&zone=${zone.slug}`} className="underline">{loc === 'en' ? 'True cost' : 'Coût réel'}</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
