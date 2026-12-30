import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import {
  getMarketSnapshots,
  getMarketZones,
  toZoneMedian,
  zoneNameOf,
  zonePathOf,
  type ZoneMedian
} from '@/lib/data';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { formatNumber } from '@/lib/currency';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'market' });
  return buildMetadata({
    title: `${t('title')} — Tivela Immobilier`,
    description: t('subtitle'),
    path: '/marche',
    locale: locale as Locale
  });
}

const EMPTY = {
  fr: 'Aucune zone de marché publiée pour l’instant. Les médianes arrivent avec la prochaine collecte.',
  en: 'No market zone published yet. Medians arrive with the next data collection.',
  ar: 'لا منطقة سوق منشورة بعد. ستصل المتوسطات مع الجمعية القادمة للبيانات.'
} as const;

export default async function MarketPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  const t = await getTranslations({ locale, namespace: 'market' });
  const snapshots = await getMarketSnapshots();
  const zones = (await getMarketZones()).map(toZoneMedian);
  const cityMap = new Map<string, { city: string; title: string; zones: ZoneMedian[] }>();
  for (const zone of zones) {
    const group = cityMap.get(zone.city) ?? { city: zone.city, title: zone.cityLabel[loc], zones: [] };
    group.zones.push(zone);
    cityMap.set(zone.city, group);
  }
  const groups = Array.from(cityMap.values());
  const label = (s: (typeof snapshots)[number]) => (loc === 'ar' ? s.indicator_ar : loc === 'en' ? s.indicator_en : s.indicator_fr);

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="px-4 pt-4 md:px-8">
        <div className="mx-auto max-w-[1180px] rounded-[32px] bg-[linear-gradient(160deg,#dbeafe_0%,#f3e8ff_55%,#fce7f3_100%)] px-6 py-12 md:px-10">
          <span className="pill-lilac">{loc === 'en' ? 'Market' : loc === 'ar' ? 'السوق' : 'Marché'}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">{t('title')}</h1>
          <p className="mt-3 max-w-2xl text-muted">{t('subtitle')}</p>
        </div>
      </header>

      {snapshots.length > 0 ? (
        <section className="max-w-site mx-auto px-4 md:px-6 py-12">
          <h2 className="font-display text-2xl font-bold mb-6">{t('indicators')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {snapshots.map((s) => (
              <div key={s.id} className="rounded-[24px] bg-white p-5 shadow-card">
                <p className="text-sm text-muted min-h-[2.6em]">{label(s)}</p>
                <p className="mt-3 text-xl font-bold tabular-nums">
                  {formatNumber(s.value, loc, s.value >= 100 ? 0 : 2)}
                  <span className="ms-1 text-xs font-medium text-muted">{s.unit}</span>
                </p>
                <p className="mt-2 text-[11px] text-muted">{s.source} · {s.period}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="py-12">
        <div className="max-w-site mx-auto px-4 md:px-6">
          <h2 className="font-display text-2xl font-bold mb-8">{t('neighborhoods')}</h2>
          {groups.length === 0 ? (
            <p className="rounded-[24px] bg-white p-6 text-sm text-muted shadow-card">{EMPTY[loc]}</p>
          ) : (
            <div className="space-y-12">
              {groups.map((g) => (
                <div key={g.city}>
                  <h3 className="font-bold text-xl mb-4">
                    <Link href={`/marche/${g.city}`} className="hover:text-cobalt">{g.title}</Link>
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {g.zones.map((n) => (
                      <Link key={n.slug} href={zonePathOf(n)} className="rounded-[24px] bg-white p-5 shadow-card transition-shadow hover:shadow-lift">
                        <p className="text-xs text-muted">{n.cityLabel[loc]}</p>
                        <p className="font-bold text-lg mt-1">{zoneNameOf(n, loc)}</p>
                        <div className="mt-3 flex justify-between text-sm">
                          <span className="tabular-nums">{formatNumber(n.medianPricePerSqm, loc)} {n.currency}/m²</span>
                          <span className="text-yield font-semibold tabular-nums">{n.grossYieldPct.toFixed(1)}%</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
