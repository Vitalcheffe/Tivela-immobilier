'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { formatNumber, formatPercent } from '@/lib/currency';
import { bandMethodLabel, observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { ARGUMENT_COPY, type ArgumentLocale } from './copy';
import { ModuleFrame } from './ModuleFrame';
import { defaultMoroccoZone } from './zone-defaults';

export function EvidencePanel({
  locale,
  zones,
  initialSlug,
  compact = false
}: {
  locale: ArgumentLocale;
  zones: ZoneMedian[];
  initialSlug?: string;
  compact?: boolean;
}) {
  const t = ARGUMENT_COPY[locale];
  const [slug, setSlug] = useState(initialSlug ?? defaultMoroccoZone(zones)?.slug ?? zones[0]?.slug ?? '');
  const zone = zones.find((item) => item.slug === slug) ?? zones[0];
  const span = useMemo(() => {
    if (!zone) return { left: 0, width: 0, median: 0 };
    const min = Math.min(zone.p25PricePerSqm, zone.medianPricePerSqm);
    const max = Math.max(zone.p75PricePerSqm, zone.medianPricePerSqm);
    const range = Math.max(1, max - min);
    return {
      left: ((zone.p25PricePerSqm - min) / range) * 100,
      width: ((zone.p75PricePerSqm - zone.p25PricePerSqm) / range) * 100,
      median: ((zone.medianPricePerSqm - min) / range) * 100
    };
  }, [zone]);

  const body = !zone ? (
    <p className="rounded-[28px] border border-line bg-white p-6 text-sm text-muted">{t.emptyZones}</p>
  ) : (
    <div className="rounded-[32px] border border-white/70 bg-white/85 p-5 shadow-glass backdrop-blur md:p-8">
      <label className="block max-w-md">
        <span className="text-xs font-semibold text-muted">{t.zone}</span>
        <select className="input mt-2" value={zone.slug} onChange={(event) => setSlug(event.target.value)}>
          {zones.map((item) => (
            <option key={item.slug} value={item.slug}>
              {zoneNameOf(item, locale)} · {item.cityLabel[locale]}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.median}</p>
          <p className="mt-2 font-display text-5xl tabular-nums tracking-tight md:text-6xl">
            {formatNumber(Math.round(zone.medianPricePerSqm), locale)}
            <span className="ms-2 text-lg text-muted">{zone.currency}/m²</span>
          </p>
          <p className="mt-2 text-sm text-muted">{t.indicative}</p>
          <div className="relative mt-8 h-3 rounded-full bg-[#FAF9F6]">
            <div className="absolute inset-y-0 rounded-full bg-cobalt/25" style={{ left: `${span.left}%`, width: `${Math.max(span.width, 4)}%` }} />
            <div className="absolute top-1/2 h-5 w-1.5 -translate-y-1/2 rounded-full bg-cobalt" style={{ left: `${span.median}%` }} />
          </div>
          <div className="mt-3 flex justify-between text-xs text-muted">
            <span>{t.p25} {formatNumber(Math.round(zone.p25PricePerSqm), locale)}</span>
            <span>{t.p75} {formatNumber(Math.round(zone.p75PricePerSqm), locale)}</span>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          <Stat label={t.sample} value={formatNumber(zone.sampleCount, locale)} />
          <Stat
            label={t.confidence}
            value={
              locale === 'en'
                ? zone.confidence
                : locale === 'ar'
                  ? zone.confidence === 'high' ? 'مرتفعة' : zone.confidence === 'low' ? 'منخفضة' : 'متوسطة'
                  : zone.confidence === 'high' ? 'élevée' : zone.confidence === 'low' ? 'faible' : 'moyenne'
            }
          />
          <Stat label={t.yield} value={formatPercent(zone.grossYieldPct, locale)} />
          <Stat label={t.yoy} value={formatPercent(zone.yoyDeltaPct, locale)} />
        </dl>
      </div>
      <div className="mt-6 rounded-[24px] bg-[#FAF9F6] p-4 text-sm leading-6 text-muted">
        <p className="font-semibold text-ink">{t.source}</p>
        <p className="mt-1">{zoneSourceLabel({
          source: zone.source,
          updated_at: zone.updatedAt,
          observation_start: zone.observationStart,
          observation_end: zone.observationEnd,
          median_price_per_sqm: zone.medianPricePerSqm,
          p25_price_per_sqm: zone.p25PricePerSqm,
          p75_price_per_sqm: zone.p75PricePerSqm,
          country: zone.country,
          sample_count: zone.sampleCount,
          band_method: zone.bandMethod
        }, locale)}</p>
        <p className="mt-2">{observationWindowLabel({
          source: zone.source,
          updated_at: zone.updatedAt,
          observation_start: zone.observationStart,
          observation_end: zone.observationEnd,
          median_price_per_sqm: zone.medianPricePerSqm,
          country: zone.country
        }, locale)}</p>
        {bandMethodLabel({
          source: zone.source,
          median_price_per_sqm: zone.medianPricePerSqm,
          p25_price_per_sqm: zone.p25PricePerSqm,
          p75_price_per_sqm: zone.p75PricePerSqm,
          country: zone.country,
          band_method: zone.bandMethod
        }, locale) ? <p className="mt-2">{bandMethodLabel({
          source: zone.source,
          median_price_per_sqm: zone.medianPricePerSqm,
          p25_price_per_sqm: zone.p25PricePerSqm,
          p75_price_per_sqm: zone.p75PricePerSqm,
          country: zone.country,
          band_method: zone.bandMethod
        }, locale)}</p> : null}
      </div>
      <Link href={zonePathOf(zone)} className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
        {t.openZone}
      </Link>
    </div>
  );

  if (compact) return body;
  return (
    <ModuleFrame id="preuve" eyebrow={t.evidenceEyebrow} title={t.evidenceTitle} accent={t.evidenceAccent} lead={t.evidenceLead}>
      {body}
    </ModuleFrame>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] border border-line bg-[#FAF9F6] p-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-2 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
