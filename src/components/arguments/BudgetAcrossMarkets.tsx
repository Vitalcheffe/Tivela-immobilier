'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { convert, formatNumber } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import { observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { ARGUMENT_COPY, type ArgumentLocale } from './copy';
import { ModuleFrame } from './ModuleFrame';
import { defaultDubaiZone, defaultMoroccoZone, zonesForCountry } from './zone-defaults';

const START: Record<string, number> = { MAD: 3_000_000, AED: 1_200_000, EUR: 280_000, USD: 300_000 };

export function BudgetAcrossMarkets({
  locale,
  zones,
  compact = false
}: {
  locale: ArgumentLocale;
  zones: ZoneMedian[];
  compact?: boolean;
}) {
  const t = ARGUMENT_COPY[locale];
  const { code, rates } = useCurrency();
  const morocco = zonesForCountry(zones, 'MA');
  const dubai = zonesForCountry(zones, 'AE');
  const [budget, setBudget] = useState(START[code] ?? 3_000_000);
  const [maSlug, setMaSlug] = useState(defaultMoroccoZone(zones)?.slug ?? '');
  const [aeSlug, setAeSlug] = useState(defaultDubaiZone(zones)?.slug ?? '');
  const previousCode = useRef(code);

  useEffect(() => {
    if (previousCode.current === code) return;
    setBudget((current) => Math.round(convert(current, previousCode.current, code, rates)));
    previousCode.current = code;
  }, [code, rates]);
  const ma = morocco.find((zone) => zone.slug === maSlug) ?? morocco[0];
  const ae = dubai.find((zone) => zone.slug === aeSlug) ?? dubai[0];

  const cards = useMemo(() => {
    return [ma, ae].filter((zone): zone is ZoneMedian => Boolean(zone)).map((zone) => {
      const area = areaForBudget(budget, code, zone, rates);
      const median = medianInCurrency(zone, code, rates);
      return { zone, area, median };
    });
  }, [ae, budget, code, ma, rates]);

  const maxArea = Math.max(...cards.map((card) => card.area), 1);
  const body = zones.length === 0 ? (
    <p className="rounded-[28px] border border-line bg-white p-6 text-sm text-muted">{t.emptyZones}</p>
  ) : (
    <div className="rounded-[32px] border border-white/70 bg-white/80 p-5 shadow-glass backdrop-blur md:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <label className="block flex-1">
          <span className="text-xs font-semibold text-muted">{t.budgetLabel} · {code}</span>
          <input
            type="range"
            min={Math.round(convert(800_000, 'MAD', code, rates))}
            max={Math.round(convert(20_000_000, 'MAD', code, rates))}
            step={Math.round(convert(50_000, 'MAD', code, rates))}
            value={budget}
            onChange={(event) => setBudget(Number(event.target.value))}
            className="mt-3 w-full accent-[#3B5BFF]"
          />
          <span className="mt-2 block font-display text-3xl tabular-nums tracking-tight">
            {formatNumber(budget, locale)} {code}
          </span>
        </label>
        <p className="text-xs text-muted">{t.beforeFees}</p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {cards.map((card, index) => (
          <article key={card.zone.slug} className="rounded-[28px] border border-line bg-[#FAF9F6] p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                {card.zone.country === 'MA' ? t.morocco : t.uae}
              </p>
              <span className={`h-2 w-2 rounded-full ${index === 0 ? 'bg-cobalt' : 'bg-[#E24B7A]'}`} />
            </div>
            <label className="mt-3 block">
              <span className="sr-only">{t.zone}</span>
              <select
                className="input"
                value={card.zone.slug}
                onChange={(event) => (card.zone.country === 'MA' ? setMaSlug(event.target.value) : setAeSlug(event.target.value))}
              >
                {(card.zone.country === 'MA' ? morocco : dubai).map((zone) => (
                  <option key={zone.slug} value={zone.slug}>
                    {zoneNameOf(zone, locale)} · {zone.cityLabel[locale]}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t.area}</p>
            <p className="mt-1 font-display text-5xl tabular-nums tracking-tight">
              {formatNumber(Math.round(card.area), locale)}
              <span className="ms-2 text-lg text-muted">m²</span>
            </p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-white">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${index === 0 ? 'bg-cobalt' : 'bg-[#E24B7A]'}`}
                style={{ width: `${Math.max(8, (card.area / maxArea) * 100)}%` }}
              />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted">{t.median}</dt>
                <dd className="font-semibold tabular-nums">{formatNumber(Math.round(card.median), locale)} {code}/m²</dd>
              </div>
              <div>
                <dt className="text-muted">{t.sample}</dt>
                <dd className="font-semibold tabular-nums">{formatNumber(card.zone.sampleCount, locale)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-5 text-muted">
              {zoneSourceLabel({
                source: card.zone.source,
                updated_at: card.zone.updatedAt,
                observation_start: card.zone.observationStart,
                observation_end: card.zone.observationEnd,
                median_price_per_sqm: card.zone.medianPricePerSqm,
                p25_price_per_sqm: card.zone.p25PricePerSqm,
                p75_price_per_sqm: card.zone.p75PricePerSqm,
                country: card.zone.country,
                sample_count: card.zone.sampleCount,
                band_method: card.zone.bandMethod
              }, locale)}
              {' · '}
              {observationWindowLabel({
                source: card.zone.source,
                updated_at: card.zone.updatedAt,
                observation_start: card.zone.observationStart,
                observation_end: card.zone.observationEnd,
                median_price_per_sqm: card.zone.medianPricePerSqm,
                country: card.zone.country
              }, locale)}
            </p>
            <Link href={zonePathOf(card.zone)} className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              {t.openZone}
            </Link>
          </article>
        ))}
      </div>
      <div className="mt-6">
        <Link href="/simulateur?tab=cout" className="btn-primary">{t.openCost}</Link>
      </div>
    </div>
  );

  if (compact) return body;
  return (
    <ModuleFrame id="budget" eyebrow={t.budgetEyebrow} title={t.budgetTitle} accent={t.budgetAccent} lead={t.budgetLead}>
      {body}
    </ModuleFrame>
  );
}
