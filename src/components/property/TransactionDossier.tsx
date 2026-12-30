'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { convert, formatNumber } from '@/lib/currency';
import type { Property } from '@/lib/types';
import type { ZoneMedian } from '@/lib/data';
import { propertyCopy } from './copy';
import {
  acquisitionBreakdown,
  countryOfProperty,
  formatDelta,
  valuationProof,
  yieldPreview,
  type DossierCurrency,
  type PropertyLocale
} from './dossier-math';

const CURRENCIES: DossierCurrency[] = ['MAD', 'AED', 'EUR'];

export function TransactionDossier({
  property,
  locale,
  zones
}: {
  property: Property;
  locale: PropertyLocale;
  /** Médianes de zones (table `market_zones`) injectées par la page serveur. */
  zones?: ZoneMedian[];
}) {
  const copy = propertyCopy(locale);
  const { rates } = useCurrency();
  const native: DossierCurrency = property.currency === 'AED' ? 'AED' : property.currency === 'EUR' ? 'EUR' : 'MAD';
  const [currency, setCurrency] = useState<DossierCurrency>(native);
  const proof = useMemo(() => valuationProof(property, rates, zones), [property, rates, zones]);
  const acquisition = useMemo(() => acquisitionBreakdown(property, rates, zones), [property, rates, zones]);
  const yields = useMemo(() => yieldPreview(property, rates, zones), [property, rates, zones]);
  const country = countryOfProperty(property);

  const money = (amount: number, from: Property['currency']) => {
    const converted = convert(amount, from, currency, rates);
    return `${formatNumber(converted, locale, converted >= 1000 ? 0 : 2)} ${currency}`;
  };

  const psm = (amount: number, from: 'MAD' | 'AED') => {
    const converted = convert(amount, from, currency, rates);
    return `${formatNumber(converted, locale, 0)} ${currency}/m²`;
  };

  const simulatorHref = country === 'AE' ? '/simulateur?tab=uae' : '/simulateur?tab=notaire';
  const corridorLabel = proof?.corridor === 'below' ? copy.below : proof?.corridor === 'above' ? copy.above : copy.inside;

  return (
    <section id="dossier" className="border border-[#E7E3DC] bg-white">
      <header className="border-b border-[#E7E3DC] bg-[#FAF9F6] px-5 py-5 md:px-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.dossierEyebrow}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-[#111111]">
              <span className="block">{copy.dossierTitle.split(',')[0]}</span>
              {copy.dossierTitle.includes(',') ? (
                <em className="font-editorial mt-1 block">{copy.dossierTitle.split(',').slice(1).join(',').trim()}</em>
              ) : null}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5C5852]">{copy.dossierLead}</p>
          </div>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.currency}</p>
            <div className="inline-flex border border-[#E7E3DC] bg-white">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-3 py-1.5 text-xs font-semibold tracking-[0.12em] ${currency === code ? 'bg-[#111111] text-white' : 'text-[#111111]'}`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-0 lg:grid-cols-2">
        <div className="border-b border-[#E7E3DC] p-5 md:p-7 lg:border-b-0 lg:border-e">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.smartProof}</p>
          {proof ? (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#5C5852]">{copy.listingPsm}</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-[#111111]" dir="ltr">{psm(proof.zonePricePerSqm, proof.zone.currency)}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5C5852]">{copy.medianPsm}</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-[#111111]" dir="ltr">{psm(proof.median, proof.zone.currency)}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#E7E3DC] pt-4">
                <div>
                  <p className="text-xs text-[#5C5852]">{copy.delta}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111111]" dir="ltr">{formatDelta(proof.deltaPct, locale)}</p>
                </div>
                <p className="text-sm text-[#5C5852]">{corridorLabel}</p>
              </div>
              <div>
                <p className="text-xs text-[#5C5852]">{copy.corridor}</p>
                <p className="mt-1 text-sm tabular-nums text-[#111111]" dir="ltr">
                  {psm(proof.p10, proof.zone.currency)} — {psm(proof.p90, proof.zone.currency)}
                </p>
                <CorridorBar listing={proof.zonePricePerSqm} p10={proof.p10} median={proof.median} p90={proof.p90} />
              </div>
              <p className="text-xs text-[#5C5852]">
                {proof.zone.name[locale]} · {proof.zone.cityLabel[locale]} · {copy.sample} n={proof.zone.sampleCount}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-[#5C5852]">{copy.rentNote}</p>
          )}
        </div>

        <div className="p-5 md:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.allIn}</p>
          {acquisition ? (
            <div className="mt-4 space-y-3">
              {acquisition.lines.map((line) => (
                <div key={line.key} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-[#5C5852]">{copy[line.key as keyof typeof copy] ?? line.key}</span>
                  <span className="tabular-nums text-[#111111]" dir="ltr">{money(line.amount, line.currency)}</span>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 border-t border-[#111111] pt-3">
                <span className="text-sm font-semibold text-[#111111]">{copy.totalAllIn}</span>
                <span className="text-lg font-semibold tabular-nums text-[#111111]" dir="ltr">{money(acquisition.totalAllIn, acquisition.currency)}</span>
              </div>
              {country === 'AE' ? (
                <div className="mt-4 space-y-2">
                  <p className="border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-xs leading-5 text-[#111111]">{copy.taxZero}</p>
                  {acquisition.goldenVisaEligible ? (
                    <p className="border border-[#111111] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111]">
                      {copy.goldenVisa}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-[#5C5852]">{copy.rentNote}</p>
          )}
        </div>
      </div>

      <div className="border-t border-[#E7E3DC] p-5 md:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.yieldTitle}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label={copy.grossYield} value={`${yields.grossYieldPct.toFixed(1)} %`} />
          <Metric label={copy.netYield} value={`${yields.netYieldPct.toFixed(1)} %`} />
          <Metric label={copy.monthlyRent} value={money(yields.monthlyRent, yields.currency)} />
          <Metric label={copy.monthlyNet} value={money(yields.monthlyNet, yields.currency)} />
        </div>
        <p className="mt-3 text-xs text-[#5C5852]">
          {copy.holding} · {yields.holdingPct} %
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link href={simulatorHref} className="inline-flex items-center border border-[#111111] bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            {copy.openSimulator}
          </Link>
          <p className="max-w-xl text-xs leading-5 text-[#5C5852]">{copy.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3">
      <p className="text-[11px] uppercase tracking-[0.12em] text-[#5C5852]">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-[#111111]" dir="ltr">{value}</p>
    </div>
  );
}

function CorridorBar({
  listing,
  p10,
  median,
  p90
}: {
  listing: number;
  p10: number;
  median: number;
  p90: number;
}) {
  const min = Math.min(p10, listing) * 0.92;
  const max = Math.max(p90, listing) * 1.08;
  const span = Math.max(1, max - min);
  const pos = (value: number) => `${Math.min(100, Math.max(0, ((value - min) / span) * 100))}%`;
  return (
    <div className="relative mt-3 h-2 bg-[#E7E3DC]">
      <div className="absolute inset-y-0 bg-[#D8D2C7]" style={{ insetInlineStart: pos(p10), width: `calc(${pos(p90)} - ${pos(p10)})` }} />
      <span className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-[#111111]" style={{ insetInlineStart: pos(median) }} />
      <span className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 border border-[#111111] bg-white" style={{ insetInlineStart: pos(listing) }} />
    </div>
  );
}
