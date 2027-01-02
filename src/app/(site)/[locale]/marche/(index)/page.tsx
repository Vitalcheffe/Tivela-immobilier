import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getMarketZones, toZoneMedian, zoneNameOf, zonePathOf } from '@/lib/data';
import { buildMarketIndicators } from '@/lib/market/indicators';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { EMIRATES } from '@/lib/fees/acquisition';
import { formatNumber, formatPercent } from '@/lib/currency';
import { getPublicMarketIntel } from '@/lib/market-intel/public';
import { PublicIntelStats } from '@/components/market/PublicIntelStats';
import { isHubCity } from '@/lib/seo-hubs';
import { BudgetAcrossMarkets } from '@/components/arguments/BudgetAcrossMarkets';
import { EvidencePanel } from '@/components/arguments/EvidencePanel';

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

export default async function MarketPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  const t = await getTranslations({ locale, namespace: 'market' });
  const intel = await getPublicMarketIntel();
  const zoneRows = await getMarketZones();
  const zones = zoneRows.map(toZoneMedian);
  const indicators = buildMarketIndicators(zoneRows, loc);
  const groups = Array.from(
    zones.reduce((map, zone) => {
      const list = map.get(zone.city) ?? [];
      list.push(zone);
      map.set(zone.city, list);
      return map;
    }, new Map<string, typeof zones>())
  );
  const empty = loc === 'en' ? 'No market zone is published yet.' : loc === 'ar' ? 'لا منطقة سوق منشورة بعد.' : 'Aucune zone de marché n’est encore publiée.';

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="px-4 pt-4 md:px-8">
        <div className="mx-auto max-w-[1180px] overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-white px-6 py-12 md:px-10">
          <span className="pill-lilac">{loc === 'en' ? 'Market' : loc === 'ar' ? 'السوق' : 'Marché'}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">{t('title')}</h1>
          <p className="mt-3 max-w-2xl text-muted">{t('subtitle')}</p>
        </div>
      </header>

      {indicators.length > 0 ? (
        <section className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
          <h2 className="font-display text-2xl font-bold mb-6">{t('indicators')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {indicators.map((card) => (
              <div key={card.id} className="rounded-[24px] bg-white p-5 shadow-card">
                <p className="text-sm text-muted min-h-[2.6em]">{card.label[loc]}</p>
                <p className="mt-3 text-xl font-bold tabular-nums">
                  {card.value}
                  <span className="ms-1 text-xs font-medium text-muted">{card.unit[loc]}</span>
                </p>
                <p className="mt-2 text-[11px] text-muted">{card.source[loc]} · <span className="whitespace-nowrap">{card.period[loc]}</span></p>
                {card.note ? <p className="mt-2 text-[11px] leading-5 text-muted">{card.note[loc]}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <BudgetAcrossMarkets locale={loc} zones={zones} />
      <EvidencePanel locale={loc} zones={zones} />
      <PublicIntelStats locale={loc} rows={intel} />

      <section className="mx-auto max-w-[1180px] px-4 pt-8 md:px-8">
        <div className="flex flex-wrap gap-2">
          <Link href="/match" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">{loc === 'ar' ? 'ماتش' : 'Match'}</Link>
          <Link href="/marche/comparer" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">{loc === 'en' ? 'Compare zones' : loc === 'ar' ? 'مقارنة المناطق' : 'Comparer les zones'}</Link>
          <Link href="/simulateur?tab=cout" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">{loc === 'en' ? 'True cost' : loc === 'ar' ? 'التكلفة الكاملة' : 'Coût réel'}</Link>
          <Link href="/investir" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">{loc === 'en' ? 'Investor calculator' : loc === 'ar' ? 'حاسبة المستثمر' : 'Calculateur investisseur'}</Link>
          <Link href="/golden-visa" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">{loc === 'ar' ? 'الإقامة الذهبية' : 'Golden Visa'}</Link>
          <Link href="/rapport-marche" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">{loc === 'en' ? 'Monthly report' : loc === 'ar' ? 'التقرير الشهري' : 'Rapport mensuel'}</Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {EMIRATES.map((emirate) => {
            const covered = zones.some((zone) => zone.city === emirate.id);
            return (
              <Link key={emirate.id} href={`/marche/${emirate.id}`} className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm">
                {emirate[loc]}
                {covered ? '' : loc === 'en' ? ' · coverage pending' : loc === 'ar' ? ' · تغطية قيد الإعداد' : ' · couverture à venir'}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1180px] px-4 md:px-8">
          <h2 className="font-display text-2xl font-bold mb-8">{t('neighborhoods')}</h2>
          {groups.length === 0 ? (
            <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-8 shadow-card">
              <p className="text-sm text-muted">{empty}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/collection" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                  {loc === 'en' ? 'Create an alert' : loc === 'ar' ? 'إنشاء تنبيه' : 'Créer une alerte'}
                </Link>
                <Link href="/contact" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
                  {loc === 'en' ? 'Contact' : loc === 'ar' ? 'تواصل' : 'Contact'}
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {groups.map(([city, cityZones]) => (
                <div key={city}>
                  <h3 className="font-bold text-xl mb-4">
                    {isHubCity(city) ? (
                      <Link href={`/marche/${city}`} className="hover:underline">
                        {cityZones[0]?.cityLabel[loc] ?? city}
                      </Link>
                    ) : (
                      cityZones[0]?.cityLabel[loc] ?? city
                    )}
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {cityZones.map((n) => (
                      <Link key={n.slug} href={zonePathOf(n)} className="rounded-[24px] bg-white p-5 shadow-card transition-shadow hover:shadow-lift">
                        <p className="text-xs text-muted">{n.cityLabel[loc]}</p>
                        <p className="font-bold text-lg mt-1">{zoneNameOf(n, loc)}</p>
                        <div className="mt-3 flex justify-between text-sm">
                          <span className="tabular-nums">{formatNumber(Math.round(n.medianPricePerSqm), loc)} {n.currency}/m²{loc === 'en' ? ' · indicative' : loc === 'ar' ? ' · استرشادي' : ' · indicatif'}</span>
                          <span className="text-yield font-semibold tabular-nums">{formatPercent(n.grossYieldPct, loc)}</span>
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
