'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { formatNumber } from '@/lib/currency';
import { IPAI_Q3_2026, OBSERVED_CITY_MEDIANS } from '@/data/observed-asking';
import { useMarket } from '@/components/providers/MarketProvider';

export function MarketIntelligence({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { market } = useMarket();
  const cities = useMemo(() => {
    const pool = market === 'AE' ? zones.filter((z) => z.country === 'AE') : market === 'MA' ? zones.filter((z) => z.country === 'MA') : zones;
    return Array.from(new Set(pool.map((z) => z.city)));
  }, [zones, market]);
  const [city, setCity] = useState(cities[0] ?? 'casablanca');
  const activeCity = cities.includes(city) ? city : cities[0];
  const cityZones = zones.filter((z) => z.city === activeCity).sort((a, b) => b.medianPricePerSqm - a.medianPricePerSqm);
  const max = cityZones[0]?.medianPricePerSqm ?? 1;
  const observed = OBSERVED_CITY_MEDIANS.find((row) => row.slug === activeCity);
  const cityLabel = cityZones[0]?.cityLabel[locale] ?? activeCity;

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="pill-mint">{locale === 'en' ? 'Market intelligence' : locale === 'ar' ? 'ذكاء السوق' : 'Intelligence marché'}</span>
          <h2 className="mt-4 font-display text-4xl font-medium tracking-tight md:text-5xl">
            {locale === 'ar' ? <>كل رقم يحمل <em className="font-editorial">عينته</em></> : locale === 'en' ? <>Every figure keeps <em className="font-editorial">its sample</em></> : <>Chaque chiffre garde <em className="font-editorial">son échantillon</em></>}
          </h2>
        </div>
        <div className="flex max-w-full gap-2 overflow-x-auto no-scrollbar pb-1">
          {cities.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => setCity(slug)}
              className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold ${slug === activeCity ? 'bg-ink text-white' : 'bg-white text-ink shadow-card'}`}
            >
              {zones.find((z) => z.city === slug)?.cityLabel[locale] ?? slug}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[32px] bg-white p-5 shadow-lift md:p-7">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-xl font-semibold">{cityLabel}</h3>
            <Link href={`/marche/${activeCity}`} className="text-sm font-semibold text-cobalt">
              {locale === 'en' ? 'City guide' : locale === 'ar' ? 'دليل المدينة' : 'Guide ville'} ↗
            </Link>
          </div>
          <ul className="mt-5 space-y-3">
            {cityZones.map((zone) => (
              <li key={zone.slug}>
                <Link href={zonePathOf(zone)} className="block rounded-[20px] bg-canvas px-4 py-3 hover:bg-white">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium">{zoneNameOf(zone, locale)}</span>
                    <span className="tabular-nums" dir="ltr">{formatNumber(zone.medianPricePerSqm, locale)} {zone.currency}/m²</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                    <div className="h-full rounded-full bg-cobalt" style={{ width: `${Math.max(8, (zone.medianPricePerSqm / max) * 100)}%` }} />
                  </div>
                  <p className="mt-2 text-[11px] text-muted">
                    P25–P75 {formatNumber(zone.p25PricePerSqm, locale)}–{formatNumber(zone.p75PricePerSqm, locale)} · {locale === 'en' ? 'sample' : locale === 'ar' ? 'العينة' : 'échantillon'} {formatNumber(zone.sampleCount, locale)} · {zone.grossYieldPct.toFixed(1)}%
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <article className="rounded-[32px] bg-[linear-gradient(160deg,#dbeafe_0%,#f3e8ff_55%,#fce7f3_100%)] p-6 shadow-card">
            <p className="text-sm font-semibold">{locale === 'en' ? 'Observed asking prices' : locale === 'ar' ? 'أسعار الطلب المرصودة' : 'Prix demandés observés'}</p>
            {observed ? (
              <>
                <p className="mt-3 text-4xl font-semibold tabular-nums" dir="ltr">{formatNumber(observed.ppm, locale)} <span className="text-base font-medium text-muted">MAD/m²</span></p>
                <p className="mt-2 text-sm text-muted">{observed.city} · {locale === 'en' ? 'sample' : 'échantillon'} {formatNumber(observed.n, locale)}</p>
              </>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted">
                {locale === 'en'
                  ? 'No observed asking-price series is published for this city yet.'
                  : locale === 'ar'
                    ? 'لا سلسلة أسعار طلب منشورة لهذه المدينة بعد.'
                    : 'Aucune série de prix demandés n’est encore publiée pour cette ville.'}
              </p>
            )}
            <p className="mt-4 text-xs leading-5 text-muted">
              {locale === 'en'
                ? 'Active listings observed 13–27 December 2026. Asking prices, not transactions. Single-source bias disclosed.'
                : locale === 'ar'
                  ? 'إعلانات نشطة مرصودة 13–27 ديسمبر 2026. أسعار مطلوبة وليست معاملات. انحياز المصدر الواحد معلن.'
                  : 'Annonces actives observées du 13 au 27 décembre 2026. Prix demandés, pas des transactions. Biais d’une seule source assumé.'}
            </p>
          </article>

          <article className="rounded-[32px] bg-ink p-6 text-white shadow-lift">
            <p className="text-sm font-semibold">{IPAI_Q3_2026.source} · {IPAI_Q3_2026.period}</p>
            <p className="mt-3 text-4xl font-semibold tabular-nums">{IPAI_Q3_2026.nationalQoqPct}%</p>
            <p className="mt-1 text-sm text-white/70">{locale === 'en' ? 'National quarter-on-quarter' : locale === 'ar' ? 'التغير الوطني ربع السنوي' : 'National, trimestre sur trimestre'}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-white/55">{locale === 'en' ? 'Year-on-year' : 'Annuel'}</dt>
                <dd className="text-xl font-semibold tabular-nums">{IPAI_Q3_2026.nationalYoyPct}%</dd>
              </div>
              <div>
                <dt className="text-white/55">{locale === 'en' ? 'Transactions' : 'Transactions'}</dt>
                <dd className="text-xl font-semibold tabular-nums">{IPAI_Q3_2026.transactionsQoqPct}%</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-5 text-white/60">
              {locale === 'en'
                ? 'IPAI measures movement, not a dirham level per m². Shown apart from asking prices.'
                : locale === 'ar'
                  ? 'مؤشر IPAI يقيس الحركة لا مستوى الدرهم للمتر. يُعرض منفصلاً عن أسعار الطلب.'
                  : 'L’IPAI mesure un mouvement, pas un niveau en dirhams au m². Affiché à part des prix demandés.'}
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
