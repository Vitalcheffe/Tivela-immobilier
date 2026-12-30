'use client';

import { useEffect, useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';
import { formatNumber } from '@/lib/currency';

type Locale = 'fr' | 'en' | 'ar';
type Period = '7d' | '30d' | '90d';

interface Metrics {
  views: number;
  leads: number;
  published: number;
  responseRate: number | null;
  slaHours: number | null;
  conversion: number | null;
  series: Array<{ day: string; count: number }>;
  formula: string;
}

const COPY = {
  fr: {
    title: 'Indicateurs',
    views: 'Vues',
    leads: 'Leads',
    response: 'Taux de réponse',
    sla: 'Délai SLA',
    conversion: 'Conversion',
    empty: 'Pas encore de mesure sur cette période.',
    formula: 'Conversion = leads gagnés / leads. Réponse = leads sortis de « nouveau » / leads. SLA = délai moyen avant premier contact.'
  },
  en: {
    title: 'KPIs',
    views: 'Views',
    leads: 'Leads',
    response: 'Response rate',
    sla: 'SLA delay',
    conversion: 'Conversion',
    empty: 'No measurement on this period yet.',
    formula: 'Conversion = won leads / leads. Response = leads that left “new” / leads. SLA = average time to first touch.'
  },
  ar: {
    title: 'المؤشرات',
    views: 'المشاهدات',
    leads: 'العملاء',
    response: 'معدل الرد',
    sla: 'مهلة SLA',
    conversion: 'التحويل',
    empty: 'لا قياس على هذه الفترة بعد.',
    formula: 'التحويل = العملاء الرابحون / العملاء. الرد = من غادروا «جديد» / العملاء. SLA = متوسط زمن أول تواصل.'
  }
} as const;

function asLocale(locale: string): Locale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

function Bars({ series }: { series: Array<{ day: string; count: number }> }) {
  const max = Math.max(1, ...series.map((item) => item.count));
  return (
    <div className="mt-4 flex h-24 items-end gap-1" aria-hidden>
      {series.map((item) => (
        <div key={item.day} className="flex-1 rounded-t bg-[#111111]" style={{ height: `${Math.max(6, (item.count / max) * 100)}%`, opacity: item.count ? 1 : 0.15 }} />
      ))}
    </div>
  );
}

export function KpiBoard({ locale }: { locale: string }) {
  const loc = asLocale(locale);
  const copy = COPY[loc];
  const [period, setPeriod] = useState<Period>('30d');
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  useEffect(() => {
    void authedFetch(`/api/workspace/metrics?period=${period}`).then(async (res) => {
      if (!res?.ok) {
        setMetrics(null);
        return;
      }
      setMetrics((await res.json()) as Metrics);
    });
  }, [period]);

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight">{copy.title}</h2>
        <div className="flex gap-1">
          {(['7d', '30d', '90d'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPeriod(item)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${period === item ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-xs leading-5 text-[#736E66]">{copy.formula}</p>
      {!metrics ? <p className="mt-4 text-sm text-[#736E66]">{copy.empty}</p> : null}
      {metrics ? (
        <>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              [copy.views, formatNumber(metrics.views, loc)],
              [copy.leads, formatNumber(metrics.leads, loc)],
              [copy.response, metrics.responseRate == null ? '—' : `${metrics.responseRate} %`],
              [copy.sla, metrics.slaHours == null ? '—' : `${metrics.slaHours} h`],
              [copy.conversion, metrics.conversion == null ? '—' : `${metrics.conversion} %`]
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-[#FAF9F6] p-3">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-[#736E66]">{label}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <Bars series={metrics.series ?? []} />
        </>
      ) : null}
    </section>
  );
}
