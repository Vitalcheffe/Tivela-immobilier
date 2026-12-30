'use client';

import { useEffect, useMemo, useState } from 'react';
import type { EstimateCondition, EstimatePropertyType } from '@/lib/smart-estimate';
import { ownerCopy } from './copy';
import { formatMoney, formatPct, type DashLocale } from './locale';
import {
  ownerCities,
  quoteStrategies,
  recommendedStrategy,
  runOwnerEstimate,
  setOwnerZones,
  zonesForOwnerCity,
  type OwnerEstimateInput,
  type SaleStrategy
} from './model';
import { OwnerCard, OwnerEyebrow, OwnerPill } from './ui';

const TYPES: EstimatePropertyType[] = ['villa', 'apartment', 'penthouse', 'terrain'];
const CONDITIONS: EstimateCondition[] = ['to_refresh', 'good', 'renovated', 'new'];

export function SmartEstimateAnchor({
  locale,
  value,
  onChange,
  strategy,
  onStrategy,
  compact = false
}: {
  locale: DashLocale;
  value: OwnerEstimateInput;
  onChange: (next: OwnerEstimateInput) => void;
  strategy: SaleStrategy;
  onStrategy: (next: SaleStrategy) => void;
  compact?: boolean;
}) {
  const copy = ownerCopy(locale);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fetch('/api/market-zones')
      .then((res) => res.json())
      .then((payload: { zones?: import('@/lib/data').ZoneMedian[] }) => {
        setOwnerZones(payload.zones ?? []);
        setReady(true);
      })
      .catch(() => setReady(true));
  }, []);
  const zones = zonesForOwnerCity(value.city);
  const estimate = useMemo(() => {
    if (!ready) return null;
    try {
      return runOwnerEstimate(value);
    } catch {
      return null;
    }
  }, [ready, value]);
  if (!estimate) {
    return <p className="text-sm text-muted">{locale === 'en' ? 'No market zone is published yet.' : locale === 'ar' ? 'لا منطقة سوق منشورة بعد.' : 'Aucune zone de marché n’est encore publiée.'}</p>;
  }
  const quotes = quoteStrategies(estimate);
  const recommended = recommendedStrategy(estimate);
  const active = quotes.find((q) => q.id === strategy) ?? quotes[1];
  const confidenceLabel =
    estimate.confidence === 'high' ? copy.highC : estimate.confidence === 'medium' ? copy.mediumC : copy.lowC;

  function patch(partial: Partial<OwnerEstimateInput>) {
    const next = { ...value, ...partial };
    if (partial.city && partial.city !== value.city) {
      next.zone = zonesForOwnerCity(partial.city)[0]?.slug ?? next.zone;
    }
    onChange(next);
  }

  return (
    <OwnerCard>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <OwnerEyebrow>{copy.estimateEyebrow}</OwnerEyebrow>
          <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111] md:text-3xl">
            {copy.estimateTitle}
          </h2>
        </div>
        <OwnerPill tone="emerald">
          {copy.confidence} {confidenceLabel}
        </OwnerPill>
      </div>

      <div className={`mt-5 grid gap-3 ${compact ? 'md:grid-cols-2' : 'md:grid-cols-4'}`}>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#736E66]">{copy.city}</span>
          <select className="input" value={value.city} onChange={(e) => patch({ city: e.target.value })}>
            {ownerCities().map((city) => (
              <option key={city.slug} value={city.slug}>
                {city.label[locale]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#736E66]">{copy.zone}</span>
          <select className="input" value={value.zone} onChange={(e) => patch({ zone: e.target.value })}>
            {zones.map((zone) => (
              <option key={zone.slug} value={zone.slug}>
                {zone.name[locale]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#736E66]">{copy.type}</span>
          <select
            className="input"
            value={value.propertyType}
            onChange={(e) => patch({ propertyType: e.target.value as EstimatePropertyType })}
          >
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {copy[type]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#736E66]">{copy.surface}</span>
          <input
            className="input"
            type="number"
            min={15}
            max={8000}
            value={value.surfaceSqm}
            onChange={(e) => patch({ surfaceSqm: Number(e.target.value) || 15 })}
          />
        </label>
        {!compact ? (
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold text-[#736E66]">{copy.condition}</span>
            <select
              className="input"
              value={value.condition}
              onChange={(e) => patch({ condition: e.target.value as EstimateCondition })}
            >
              {CONDITIONS.map((condition) => (
                <option key={condition} value={condition}>
                  {copy[condition]}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: copy.low, amount: estimate.low },
          { label: copy.mid, amount: estimate.mid },
          { label: copy.high, amount: estimate.high }
        ].map((row) => (
          <div key={row.label} className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{row.label}</p>
            <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-[#111111]">
              {formatMoney(row.amount, estimate.currency, locale)}
            </p>
          </div>
        ))}
      </div>

      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-[#736E66]">{copy.psm}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatMoney(estimate.pricePerSqm, estimate.currency, locale)}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#736E66]">{copy.zoneMedian}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatMoney(estimate.zoneMedianPerSqm, estimate.currency, locale)}</dd>
        </div>
        <div>
          <dt className="text-xs text-[#736E66]">{copy.vsZone}</dt>
          <dd className="mt-1 font-semibold tabular-nums">
            {estimate.deltaVsZonePct >= 0 ? '+' : ''}
            {formatPct(estimate.deltaVsZonePct, locale)}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-xs text-[#736E66]">
        {copy.sample}: n = {estimate.zone.sampleCount}
      </p>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.strategy}</p>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          {quotes.map((quote) => {
            const selected = quote.id === strategy;
            const label = quote.id === 'fast' ? copy.fast : quote.id === 'optimal' ? copy.optimal : copy.offmarket;
            const hint = quote.id === 'fast' ? copy.fastHint : quote.id === 'optimal' ? copy.optimalHint : copy.offHint;
            return (
              <button
                key={quote.id}
                type="button"
                onClick={() => onStrategy(quote.id)}
                className={`rounded-2xl border px-4 py-3 text-start transition ${
                  selected ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white text-[#111111]'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{label}</span>
                  {quote.id === recommended ? (
                    <span className={`text-[10px] uppercase tracking-[0.12em] ${selected ? 'text-white/70' : 'text-emerald-800'}`}>
                      ●
                    </span>
                  ) : null}
                </span>
                <span className={`mt-2 block text-xs leading-relaxed ${selected ? 'text-white/75' : 'text-[#736E66]'}`}>{hint}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-6 text-sm">
          <p>
            <span className="text-[#736E66]">{copy.asking} · </span>
            <span className="font-semibold tabular-nums">{formatMoney(active.asking, estimate.currency, locale)}</span>
          </p>
          <p>
            <span className="text-[#736E66]">{copy.horizon} · </span>
            <span className="font-semibold tabular-nums">
              {active.horizonDays} {copy.days}
            </span>
          </p>
        </div>
      </div>

      {!compact ? (
        <div className="mt-6 rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.formula}</p>
          <p className="mt-2 text-sm leading-relaxed text-[#111111]">{copy.formulaBody}</p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.factors}</p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#111111]">
            {estimate.factors.map((factor) => (
              <li key={factor.fr}>{factor[locale]}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </OwnerCard>
  );
}
