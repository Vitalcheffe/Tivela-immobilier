'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Database, LineChart, MapPinned } from 'lucide-react';
import type { MarketSnapshot } from '@/lib/types';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { Link } from '@/i18n/navigation';
import { useMarket } from '@/components/providers/MarketProvider';
import { IPAI_Q3_2026, OBSERVED_ASKING_META, OBSERVED_CITY_MEDIANS } from '@/data/observed-asking';

const ICONS = [LineChart, MapPinned, Database];

function formatNumber(value: number, locale: 'fr' | 'en' | 'ar'): string {
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return new Intl.NumberFormat(tag, { maximumFractionDigits: 2 }).format(value);
}

export function InsightsSplit({ snapshots, zones }: { snapshots: MarketSnapshot[]; zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { market } = useMarket();
  const [active, setActive] = useState(0);

  const zoneCards = useMemo(() => {
    const pool = market === 'compare' ? zones : zones.filter((z) => z.country === market);
    return pool.slice(0, 6);
  }, [zones, market]);

  const useSnapshots = snapshots.length > 0;
  const selectionCount = useSnapshots ? Math.min(6, snapshots.length) : zoneCards.length;
  if (selectionCount === 0 && OBSERVED_CITY_MEDIANS.length === 0) return null;

  const snapshot = useSnapshots ? snapshots[Math.min(active, snapshots.length - 1)] : null;
  const zone = !useSnapshots ? zoneCards[Math.min(active, Math.max(zoneCards.length - 1, 0))] : null;

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-24">
      <div className="mb-5 flex flex-wrap gap-2">
        <span className="pill-mint">{locale === 'ar' ? 'أدلة' : locale === 'en' ? 'Evidence' : 'Preuves'}</span>
        <span className="pill-lilac">{locale === 'ar' ? 'منهجية' : locale === 'en' ? 'Methodology' : 'Méthodologie'}</span>
      </div>
      <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {locale === 'ar' ? (
            <>ذكاء عقاري و<em className="font-editorial">رؤى</em></>
          ) : locale === 'en' ? (
            <>Property intelligence & <em className="font-editorial">insights</em></>
          ) : (
            <>Intelligence immobilière & <em className="font-editorial">insights</em></>
          )}
        </h2>
        <p className="max-w-md text-sm leading-6 text-muted">
          {locale === 'ar'
            ? 'أسعار الطلب والمؤشرات الرسمية تُعرض منفصلة. كل رقم يحمل مصدره وعينته.'
            : locale === 'en'
              ? 'Asking prices and official indices stay separate. Every figure keeps its source and sample.'
              : 'Prix demandés et indices officiels restent séparés. Chaque chiffre garde sa source et son échantillon.'}
        </p>
      </div>

      <div className="mt-8 grid overflow-hidden rounded-[32px] bg-white shadow-lift lg:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-3 p-5 md:p-7">
          {useSnapshots
            ? snapshots.slice(0, 6).map((item, i) => {
                const on = i === active;
                const Icon = ICONS[i % ICONS.length];
                const label = locale === 'ar' ? item.indicator_ar : locale === 'en' ? item.indicator_en : item.indicator_fr;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActive(i)}
                    className={`w-full rounded-[24px] p-5 text-start transition ${on ? 'bg-[#141416] text-white shadow-lift' : 'bg-canvas text-ink hover:bg-white'}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`grid h-9 w-9 place-items-center rounded-full ${on ? 'bg-white/10' : 'bg-white'}`}>
                        <Icon size={16} />
                      </span>
                      <p className={`text-xs font-semibold tracking-[0.16em] ${on ? 'text-white/60' : 'text-muted'}`}>
                        {item.city} · {item.country}
                      </p>
                    </div>
                    <p className="mt-3 text-base font-semibold leading-6">{label}</p>
                    <p className={`mt-1 text-sm tabular-nums ${on ? 'text-white/70' : 'text-muted'}`} dir="ltr">
                      {formatNumber(item.value, locale)} {item.unit}
                    </p>
                  </button>
                );
              })
            : zoneCards.map((item, i) => {
                const on = i === active;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActive(i)}
                    className={`w-full rounded-[24px] p-5 text-start transition ${on ? 'bg-[#141416] text-white shadow-lift' : 'bg-canvas text-ink hover:bg-white'}`}
                  >
                    <p className={`text-xs font-semibold tracking-[0.16em] ${on ? 'text-white/60' : 'text-muted'}`}>
                      {item.cityLabel[locale]} · {item.country}
                    </p>
                    <p className="mt-2 text-base font-semibold">{zoneNameOf(item, locale)}</p>
                    <p className={`mt-1 text-sm tabular-nums ${on ? 'text-white/70' : 'text-muted'}`} dir="ltr">
                      {formatNumber(item.medianPricePerSqm, locale)} {item.currency}/m² · {locale === 'en' ? 'sample' : locale === 'ar' ? 'العينة' : 'échantillon'} {formatNumber(item.sampleCount, locale)}
                    </p>
                  </button>
                );
              })}
        </div>

        <div className="relative flex min-h-[460px] items-center justify-center bg-[linear-gradient(160deg,#dbeafe_0%,#f3e8ff_48%,#fce7f3_100%)] p-6 md:p-10">
          <motion.div
            key={snapshot?.id ?? zone?.slug ?? 'empty'}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-[380px] rounded-[28px] bg-white p-6 shadow-lift"
          >
            {snapshot ? (
              <>
                <p className="text-sm text-muted">{locale === 'ar' ? snapshot.indicator_ar : locale === 'en' ? snapshot.indicator_en : snapshot.indicator_fr}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums md:text-4xl" dir="ltr">
                  {formatNumber(snapshot.value, locale)} <span className="text-base font-medium text-muted">{snapshot.unit}</span>
                </p>
                <p className="mt-4 text-xs leading-6 text-muted">
                  {snapshot.source} · {snapshot.period}
                </p>
              </>
            ) : zone ? (
              <>
                <p className="text-sm text-muted">{zoneNameOf(zone, locale)}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums" dir="ltr">
                  {formatNumber(zone.medianPricePerSqm, locale)} <span className="text-base font-medium text-muted">{zone.currency}/m²</span>
                </p>
                <p className="mt-3 text-sm text-muted">
                  P25–P75 · {formatNumber(zone.p25PricePerSqm, locale)}–{formatNumber(zone.p75PricePerSqm, locale)} · {locale === 'en' ? 'sample' : locale === 'ar' ? 'العينة' : 'échantillon'} {formatNumber(zone.sampleCount, locale)}
                </p>
                <Link href={zonePathOf(zone)} className="mt-4 inline-flex text-sm font-semibold text-cobalt">
                  {locale === 'ar' ? 'افتح الدليل' : locale === 'en' ? 'Open the guide' : 'Ouvrir le guide'} ↗
                </Link>
              </>
            ) : null}
          </motion.div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <article className="rounded-[28px] bg-white p-5 shadow-card">
          <p className="text-sm font-semibold">{locale === 'ar' ? 'أسعار الطلب المرصودة · المغرب' : locale === 'en' ? 'Observed asking prices · Morocco' : 'Prix demandés observés · Maroc'}</p>
          <p className="mt-2 text-xs leading-5 text-muted">
            {locale === 'en'
              ? 'Observed active listings — asking prices, not transactions · 13–27 December 2026. Single-source bias disclosed.'
              : locale === 'ar'
                ? 'إعلانات نشطة مرصودة — أسعار مطلوبة وليست معاملات · 13–27 ديسمبر 2026. انحياز المصدر الواحد معلن.'
                : `${OBSERVED_ASKING_META.source} · ${OBSERVED_ASKING_META.freshness}. Biais d’une seule source assumé.`}
          </p>
          <ul className="mt-4 space-y-2">
            {OBSERVED_CITY_MEDIANS.slice(0, 4).map((row) => (
              <li key={row.slug} className="flex items-center justify-between text-sm">
                <span>{row.city}</span>
                <span className="tabular-nums text-muted" dir="ltr">
                  {formatNumber(row.ppm, locale)} MAD/m² · {locale === 'en' ? 'sample' : locale === 'ar' ? 'العينة' : 'échantillon'} {formatNumber(row.n, locale)}
                </span>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-[28px] bg-white p-5 shadow-card">
          <p className="text-sm font-semibold">{IPAI_Q3_2026.source} · {IPAI_Q3_2026.period}</p>
          <p className="mt-2 text-xs leading-5 text-muted">
            {locale === 'en'
              ? 'IPAI measures movement, not a dirham level per m². Shown separately from asking prices.'
              : locale === 'ar'
                ? 'مؤشر IPAI يقيس الحركة لا مستوى الدرهم للمتر. يُعرض منفصلاً عن أسعار الطلب.'
                : 'L’IPAI mesure un mouvement, pas un niveau en dirhams au m². Affiché séparément des prix demandés.'}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted">{locale === 'en' ? 'National QoQ' : 'National T/T'}</dt>
              <dd className="text-xl font-semibold tabular-nums">{IPAI_Q3_2026.nationalQoqPct}%</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">{locale === 'en' ? 'National YoY' : 'National A/A'}</dt>
              <dd className="text-xl font-semibold tabular-nums">{IPAI_Q3_2026.nationalYoyPct}%</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted">{locale === 'en' ? 'Transaction volume QoQ' : 'Volume de transactions T/T'}</dt>
              <dd className="text-xl font-semibold tabular-nums">{IPAI_Q3_2026.transactionsQoqPct}%</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
