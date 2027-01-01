'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/market/zone-label';
import { convert } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import { observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { ARGUMENT_COPY, type ArgumentLocale } from './copy';
import { AnimatedFigure } from './AnimatedFigure';
import { ModuleFrame } from './ModuleFrame';
import { defaultDubaiZone, defaultMoroccoZone, zonesForCountry } from './zone-defaults';
import { SourcePill } from './SourcePill';
import { readVisitorIntent, writeVisitorIntent } from '@/lib/visitor-intent';

const START: Record<string, number> = { MAD: 3_000_000, AED: 1_200_000, EUR: 280_000, USD: 300_000 };

function shortSource(zone: ZoneMedian, locale: ArgumentLocale): string {
  const day = zone.observationEnd?.slice(0, 10) || zone.updatedAt?.slice(0, 10);
  const label =
    zone.country === 'AE'
      ? locale === 'en'
        ? 'Dubai aggregate'
        : locale === 'ar'
          ? 'تجميع دبي'
          : 'Agrégat Dubaï'
      : locale === 'en'
        ? 'Neighbourhood aggregate'
        : locale === 'ar'
          ? 'تجميع الحي'
          : 'Agrégat de quartier';
  return day ? `${label} · ${day}` : label;
}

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
  const hydrated = useRef(false);

  useEffect(() => {
    const saved = readVisitorIntent();
    if (saved) {
      setBudget(Math.round(convert(saved.budget, saved.currency, code, rates)));
      if (saved.maZone) setMaSlug(saved.maZone);
      if (saved.aeZone) setAeSlug(saved.aeZone);
    }
    hydrated.current = true;
  }, [code, rates]);

  useEffect(() => {
    if (previousCode.current === code) return;
    setBudget((current) => Math.round(convert(current, previousCode.current, code, rates)));
    previousCode.current = code;
  }, [code, rates]);

  useEffect(() => {
    if (!hydrated.current) return;
    writeVisitorIntent({ budget, currency: code, maZone: maSlug, aeZone: aeSlug, zone: maSlug || aeSlug });
  }, [aeSlug, budget, code, maSlug]);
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
    <div className="rounded-[32px] border border-line bg-white p-4 shadow-card md:p-8">
      <label className="block">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{t.budgetLabel}</span>
        <p className="mt-2 font-display text-[clamp(2rem,6vw,3.4rem)] font-semibold tracking-tight">
          <AnimatedFigure value={budget} locale={locale} />
          <span className="ms-2 text-lg text-muted">{code}</span>
        </p>
        <input
          type="range"
          min={Math.round(convert(800_000, 'MAD', code, rates))}
          max={Math.round(convert(20_000_000, 'MAD', code, rates))}
          step={Math.round(convert(50_000, 'MAD', code, rates))}
          value={budget}
          onChange={(event) => setBudget(Number(event.target.value))}
          className="tivela-range mt-4 w-full"
          aria-label={t.budgetLabel}
        />
      </label>

      <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible">
        {cards.map((card, index) => (
          <article key={card.zone.slug} className="min-w-[86%] snap-center rounded-[28px] bg-[#FAF9F6] p-5 pb-8 md:min-w-0 md:p-6" style={{ viewTransitionName: `zone-${card.zone.slug}` }}>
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
            <p className="mt-6 font-display text-[clamp(3.4rem,12vw,5.6rem)] font-semibold leading-none tracking-tight">
              <AnimatedFigure value={Math.round(card.area)} locale={locale} />
              <span className="ms-2 align-top text-xl text-muted">m²</span>
            </p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${index === 0 ? 'bg-cobalt' : 'bg-[#E24B7A]'}`}
                style={{ width: `${Math.max(8, (card.area / maxArea) * 100)}%` }}
              />
            </div>
            <p className="mt-4 text-sm tabular-nums text-muted">
              <AnimatedFigure value={Math.round(card.median)} locale={locale} /> {code}/m²
              <span className="mx-2">·</span>
              n {card.zone.sampleCount}
            </p>
            <SourcePill
              label={shortSource(card.zone, locale)}
              detail={`${zoneSourceLabel({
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
              }, locale)} ${observationWindowLabel({
                source: card.zone.source,
                updated_at: card.zone.updatedAt,
                observation_start: card.zone.observationStart,
                observation_end: card.zone.observationEnd,
                median_price_per_sqm: card.zone.medianPricePerSqm,
                country: card.zone.country
              }, locale)}`}
            />
            <TransitionLink href={zonePathOf(card.zone)} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              {t.openZone}
            </TransitionLink>
          </article>
        ))}
      </div>
    </div>
  );

  if (compact) return body;
  return (
    <ModuleFrame id="budget" eyebrow={t.budgetEyebrow} title={t.budgetTitle} accent={t.budgetAccent}>
      {body}
    </ModuleFrame>
  );
}
