'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  certificationLabel,
  getActiveMarkets,
  getExpansionMarkets,
  getMarket,
  marketName,
  type MarketConfig
} from '@/data/markets-registry';
import { FALLBACK_RATES, SITE } from '@/lib/constants';
import type { RateTable } from '@/lib/types';
import { readVisitorIntent, writeVisitorIntent } from '@/lib/visitor-intent';
import {
  DISPLAY_CURRENCIES,
  HORIZONS,
  computeMemo,
  defaultPrice,
  formatMemoMoney,
  formatPct,
  formatPlainPct,
  type DisplayCurrency,
  type HoldingHorizon
} from './calc';
import { diligenceItems, memoCopy, type MemoLocale } from './copy';
import { MemoUnlockCard, readMemoUnlocked } from './MemoUnlockCard';
import { citiesForMarket, defaultSelection, hubForZoneCity, zonesForCity, type MemoZone } from './zones';

const ACTIVE = getActiveMarkets();
const EXPANSION = getExpansionMarkets();

function fieldClass() {
  return 'mt-1.5 w-full border border-[#E7E3DC] bg-white px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]';
}

export function MemoExperience({ locale, rows }: { locale: MemoLocale; rows: MemoZone[] }) {
  const copy = memoCopy(locale);
  const initialMarket = ACTIVE[0];
  const initial = initialMarket ? defaultSelection(initialMarket, rows) : { city: '', zone: undefined };

  const [marketId, setMarketId] = useState(initialMarket?.id ?? 'ma');
  const [city, setCity] = useState(initial.city);
  const [zoneSlug, setZoneSlug] = useState(initial.zone?.slug ?? '');
  const [surface, setSurface] = useState(120);
  const [price, setPrice] = useState(initial.zone ? defaultPrice(initial.zone, 120) : 0);
  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [horizon, setHorizon] = useState<HoldingHorizon>(10);
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>(
    (initialMarket?.currency as DisplayCurrency) || 'MAD'
  );
  const [rates, setRates] = useState<RateTable>(FALLBACK_RATES);
  const [unlocked, setUnlocked] = useState(false);

  const market = getMarket(marketId) ?? initialMarket;
  const cities = market ? citiesForMarket(market, locale, rows) : [];
  const zones = market ? zonesForCity(market, city, rows) : [];
  const zone: MemoZone | undefined = zones.find((item) => item.slug === zoneSlug) ?? zones[0];

  const intentReady = useRef(false);

  useEffect(() => {
    setUnlocked(readMemoUnlocked());
    const saved = readVisitorIntent();
    if (saved?.zone) {
      const match = rows.find((item) => item.slug === saved.zone);
      if (match) {
        setCity(match.city);
        setZoneSlug(match.slug);
        if (saved.budget > 0) setPrice(saved.budget);
      }
    }
    intentReady.current = true;
  }, [rows]);

  useEffect(() => {
    if (!intentReady.current || !zoneSlug) return;
    writeVisitorIntent({ zone: zoneSlug, budget: price > 0 ? price : undefined, currency: displayCurrency === 'AED' ? 'AED' : 'MAD' });
  }, [displayCurrency, price, zoneSlug]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/rates')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { rates?: RateTable } | null) => {
        if (!cancelled && payload?.rates) setRates(payload.rates);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function applyMarket(next: MarketConfig) {
    const selection = defaultSelection(next, rows);
    setMarketId(next.id);
    setCity(selection.city);
    setZoneSlug(selection.zone?.slug ?? '');
    if (selection.zone) setPrice(defaultPrice(selection.zone, surface));
    if (next.currency === 'MAD' || next.currency === 'AED' || next.currency === 'EUR') {
      setDisplayCurrency(next.currency);
    }
  }

  function applyCity(nextCity: string) {
    if (!market) return;
    const nextZones = zonesForCity(market, nextCity, rows);
    const nextZone = nextZones[0];
    setCity(nextCity);
    setZoneSlug(nextZone?.slug ?? '');
    if (nextZone) setPrice(defaultPrice(nextZone, surface));
  }

  function applyZone(nextSlug: string) {
    const nextZone = zones.find((item) => item.slug === nextSlug);
    setZoneSlug(nextSlug);
    if (nextZone) setPrice(defaultPrice(nextZone, surface));
  }

  function applySurface(next: number) {
    const safe = Math.max(1, next);
    setSurface(safe);
    if (zone) setPrice(defaultPrice(zone, safe));
  }

  const hubSlug = market ? (hubForZoneCity(market, city)?.slug ?? city) : city;

  const result = useMemo(() => {
    if (!market || !zone) return null;
    return computeMemo({
      market,
      hubSlug,
      zone,
      price,
      surface,
      downPaymentPct,
      horizon
    });
  }, [market, zone, hubSlug, price, surface, downPaymentPct, horizon]);

  if (!market || !zone || !result) {
    return (
      <div className="bg-[#FAF9F6] px-4 py-24 text-center text-[#5C5852]">
        {copy.noZones}
      </div>
    );
  }

  const money = (amount: number, from = market.currency) =>
    formatMemoMoney(amount, from, displayCurrency, locale, rates);
  const veiled = (value: string) => (unlocked ? value : '—');

  const verdictLabel =
    result.verdict === 'below' ? copy.verdictBelow : result.verdict === 'premium' ? copy.verdictPremium : copy.verdictMarket;

  const interest = [
    'investment_memo',
    market.id,
    city,
    zone.slug,
    `${Math.round(price)} ${market.currency}`,
    `${surface}m2`,
    verdictLabel
  ].join(' · ');

  const waPhone = SITE.whatsappPhone.replace(/[^\d]/g, '');
  const waText = `${copy.waPrefill} — ${marketName(market, locale)} / ${zone.name[locale]} — ${money(price)} — ${verdictLabel}`;
  const waHref = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`
    : `https://wa.me/?text=${encodeURIComponent(waText)}`;

  const feePct = formatPlainPct(result.feeRate * 100, locale, result.feeRate * 100 % 1 === 0 ? 0 : 1);
  const feeRange =
    result.feeMinRate !== result.feeMaxRate
      ? `${formatPlainPct(result.feeMinRate * 100, locale, 0)} – ${formatPlainPct(result.feeMaxRate * 100, locale, 0)}`
      : null;

  return (
    <div className="memo-root -mt-24 min-h-screen overflow-x-clip bg-[#FAF9F6] text-[#111111] md:-mt-28">
      <style>{`
        @media print {
          header, footer, .concierge-fab, .concierge-panel, .memo-noprint { display: none !important; }
          .memo-root { background: #FAF9F6 !important; }
          .memo-gated-blur { filter: none !important; }
          .memo-unlock-overlay { display: none !important; }
        }
      `}</style>

      <header className="border-b border-[#E7E3DC] px-4 pb-12 pt-28 md:px-8 md:pt-32">
        <div className="mx-auto max-w-[1120px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl tracking-tight text-[#111111] md:text-5xl">
            {copy.title}{' '}
            <em className="font-editorial text-[#111111]">{copy.titleAccent}</em>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5C5852]">{copy.lead}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1120px] items-start gap-10 px-4 py-12 md:px-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <section className="memo-noprint min-w-0 border border-[#E7E3DC] bg-white p-5 md:p-8">
          <h2 className="font-display text-xl text-[#111111]">{copy.inputsTitle}</h2>
          <div className="mt-6 grid gap-4">
            <label className="block text-xs font-semibold text-[#5C5852]">
              {copy.market}
              <select
                className={fieldClass()}
                value={market.id}
                onChange={(event) => {
                  const next = getMarket(event.target.value);
                  if (next?.active) applyMarket(next);
                }}
              >
                {ACTIVE.map((item) => (
                  <option key={item.id} value={item.id}>
                    {marketName(item, locale)}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#5C5852]">
                {copy.city}
                <select className={fieldClass()} value={city} onChange={(event) => applyCity(event.target.value)}>
                  {cities.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-semibold text-[#5C5852]">
                {copy.zone}
                <select className={fieldClass()} value={zone.slug} onChange={(event) => applyZone(event.target.value)} style={{ viewTransitionName: `zone-${zone.slug}` }}>
                  {zones.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name[locale]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#5C5852]">
                {copy.price} ({market.currency})
                <input
                  className={fieldClass()}
                  type="number"
                  min={0}
                  step={1000}
                  value={price}
                  onChange={(event) => setPrice(Math.max(0, Number(event.target.value) || 0))}
                />
              </label>
              <label className="block text-xs font-semibold text-[#5C5852]">
                {copy.surface}
                <input
                  className={fieldClass()}
                  type="number"
                  min={1}
                  step={1}
                  value={surface}
                  onChange={(event) => applySurface(Number(event.target.value) || 1)}
                />
              </label>
            </div>
            <label className="block text-xs font-semibold text-[#5C5852]">
              {copy.downPayment}
              <input
                className="mt-3 w-full accent-[#111111]"
                type="range"
                min={10}
                max={100}
                step={5}
                value={downPaymentPct}
                onChange={(event) => setDownPaymentPct(Number(event.target.value))}
              />
              <span className="mt-1 block tabular-nums text-sm text-[#111111]">{downPaymentPct}%</span>
            </label>
            <fieldset>
              <legend className="text-xs font-semibold text-[#5C5852]">{copy.horizon}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {HORIZONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setHorizon(item)}
                    className={`border px-4 py-2 text-sm ${
                      horizon === item
                        ? 'border-[#111111] bg-[#111111] text-[#FAF9F6]'
                        : 'border-[#E7E3DC] bg-white text-[#111111]'
                    }`}
                  >
                    {item} {copy.years}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-xs font-semibold text-[#5C5852]">{copy.displayCurrency}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {DISPLAY_CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setDisplayCurrency(code)}
                    className={`border px-4 py-2 text-sm ${
                      displayCurrency === code
                        ? 'border-[#111111] bg-[#111111] text-[#FAF9F6]'
                        : 'border-[#E7E3DC] bg-white text-[#111111]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          {EXPANSION.length > 0 ? (
            <div className="mt-8 border-t border-[#E7E3DC] pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.expansion}</p>
              <p className="mt-2 text-sm text-[#6B6B6B]">{copy.expansionHint}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {EXPANSION.map((item) => (
                  <li
                    key={item.id}
                    className="border border-[#E7E3DC] px-3 py-1 text-xs uppercase tracking-[0.12em] text-[#5C5852]"
                  >
                    {marketName(item, locale)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section className="min-w-0">
          <p className="hidden print:block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">
            {copy.printHeading}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
              {copy.certification}
            </span>
            <span className="border border-[#E7E3DC] px-3 py-1 text-[11px] uppercase tracking-[0.12em] text-[#5C5852]">
              {certificationLabel(market, locale)}
            </span>
          </div>

          <div className="mt-6 border border-[#E7E3DC] bg-white p-6 md:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.publicTitle}</p>
            <p className="mt-3 font-display text-3xl text-[#111111] md:text-4xl">{verdictLabel}</p>
            <p className="mt-2 text-sm tabular-nums text-[#5C5852]">
              {formatPct(result.deltaPct, locale)} {copy.vsMedian}
            </p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="border-t border-[#E7E3DC] pt-3">
                <dt className="text-xs text-[#5C5852]">{copy.impliedSqm}</dt>
                <dd className="mt-1 tabular-nums text-lg">{money(result.impliedPricePerSqm)}</dd>
              </div>
              <div className="border-t border-[#E7E3DC] pt-3">
                <dt className="text-xs text-[#5C5852]">{copy.zoneMedian}</dt>
                <dd className="mt-1 tabular-nums text-lg">{money(result.medianPricePerSqm)}</dd>
              </div>
              <div className="border-t border-[#E7E3DC] pt-3 sm:col-span-2">
                <dt className="text-xs text-[#5C5852]">{copy.allIn}</dt>
                <dd className="mt-1 font-display text-3xl tabular-nums">{money(result.allInCost)}</dd>
                <p className="mt-1 text-sm text-[#5C5852]">
                  {copy.fees} {feePct}
                  {feeRange ? ` · ${copy.feeRange} ${feeRange}` : ''} · {money(result.feeAmount)} {copy.feeIncluded}
                </p>
              </div>
              <div className="border-t border-[#E7E3DC] pt-3">
                <dt className="text-xs text-[#5C5852]">{copy.grossYield}</dt>
                <dd className="mt-1 tabular-nums text-lg">{formatPlainPct(result.grossYieldPct, locale)}</dd>
                <p className="mt-1 text-xs text-[#6B6B6B]">{copy.occupancyBase}</p>
              </div>
              <div className="border-t border-[#E7E3DC] pt-3">
                <dt className="text-xs text-[#5C5852]">{copy.netYield}</dt>
                <dd className="mt-1 tabular-nums text-lg">{formatPlainPct(result.netYieldPct, locale)}</dd>
              </div>
            </dl>
            {market.id === 'ae' && result.goldenVisaThreshold ? (
              <p className="mt-5 inline-flex border border-[#111111] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em]">
                {result.goldenVisaEligible
                  ? copy.goldenVisa
                  : `${copy.goldenVisaGap} · ${formatMemoMoney(result.goldenVisaGap, 'AED', displayCurrency, locale, rates)}`}
              </p>
            ) : null}
            <p className="mt-5 text-xs text-[#6B6B6B]">
              {copy.sampleNote} n = {zone.sampleCount}
              {zone.source ? ` · ${zone.source}` : ''}
            </p>
          </div>

          <div className="relative mt-8 min-h-[640px]">
            <div
              className={`memo-gated-blur min-w-0 overflow-hidden border border-[#E7E3DC] bg-white p-5 md:p-8 ${
                unlocked ? '' : 'pointer-events-none select-none blur-[7px]'
              }`}
              aria-hidden={!unlocked}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.gatedTitle}</p>
              <h2 className="mt-2 font-display text-2xl">{copy.cashflowTitle}</h2>
              <p className="mt-1 text-sm text-[#5C5852]">
                {horizon === 10
                  ? `${copy.irr} 10 ${copy.years} · ${veiled(formatPlainPct(result.irr10, locale))}`
                  : `${copy.irrHorizon} ${horizon} ${copy.years} · ${veiled(formatPlainPct(result.irrHorizon, locale))} · ${copy.irr} 10 ${copy.years} · ${veiled(formatPlainPct(result.irr10, locale))}`}
              </p>
              <p className="mt-2 text-xs text-[#6B6B6B]">{copy.netIncomeHint}</p>
              <div className="mt-4 max-w-full overflow-x-auto">
                <table className="w-full min-w-[520px] text-start text-sm">
                  <thead>
                    <tr className="border-b border-[#E7E3DC] text-xs uppercase tracking-[0.12em] text-[#5C5852]">
                      <th className="py-2 pe-3 font-semibold">{copy.year}</th>
                      <th className="py-2 pe-3 font-semibold">{copy.netIncome}</th>
                      <th className="py-2 pe-3 font-semibold">{copy.equity}</th>
                      <th className="py-2 font-semibold">{copy.exit}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.years.map((row) => (
                      <tr key={row.year} className="border-b border-[#E7E3DC] tabular-nums">
                        <td className="py-2 pe-3">{row.year}</td>
                        <td className="py-2 pe-3">{veiled(money(row.netIncome))}</td>
                        <td className="py-2 pe-3">{veiled(money(row.equity))}</td>
                        <td className="py-2">{veiled(money(row.exitValue))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-8 font-display text-xl">{copy.sensitivityTitle}</h3>
              <div className="mt-3 max-w-full overflow-x-auto">
                <table className="w-full min-w-[480px] text-start text-sm">
                  <thead>
                    <tr className="border-b border-[#E7E3DC] text-xs uppercase tracking-[0.12em] text-[#5C5852]">
                      <th className="py-2 pe-3 font-semibold">{copy.occupancy}</th>
                      <th className="py-2 pe-3 font-semibold">{copy.appreciation}</th>
                      <th className="py-2 pe-3 font-semibold">{copy.netYield}</th>
                      <th className="py-2 font-semibold">{copy.irr}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.sensitivity.map((cell) => (
                      <tr key={`${cell.occupancy}-${cell.appreciation}`} className="border-b border-[#E7E3DC] tabular-nums">
                        <td className="py-2 pe-3">{formatPlainPct(cell.occupancy * 100, locale, 0)}</td>
                        <td className="py-2 pe-3">{formatPlainPct(cell.appreciation * 100, locale, 0)}</td>
                        <td className="py-2 pe-3">{veiled(formatPlainPct(cell.netYield, locale))}</td>
                        <td className="py-2">{veiled(formatPlainPct(cell.irr, locale))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mt-8 font-display text-xl">{copy.negotiationTitle}</h3>
              <p className="mt-2 tabular-nums text-lg">
                {veiled(money(result.negotiationLow))} — {veiled(money(result.negotiationHigh))}
              </p>

              <h3 className="mt-8 font-display text-xl">{copy.diligenceTitle}</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#5C5852]">
                {diligenceItems(market.id, locale).map((item) => (
                  <li key={item} className="border-s-2 border-[#E7E3DC] ps-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {!unlocked ? (
              <div className="memo-unlock-overlay absolute inset-0 bg-[#FAF9F6]/55 backdrop-blur-[2px]">
                <div className="sticky top-28 flex justify-center px-3 py-4 sm:px-4">
                  <MemoUnlockCard locale={locale} interest={interest} onUnlocked={() => setUnlocked(true)} />
                </div>
              </div>
            ) : (
              <div className="memo-noprint mt-6 flex flex-col gap-3 sm:flex-row">
                <p className="sr-only">{copy.unlocked}</p>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center border border-[#111111] bg-[#111111] px-5 py-3 text-sm font-semibold text-[#FAF9F6]"
                >
                  {copy.print}
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center border border-[#111111] bg-white px-5 py-3 text-sm font-semibold text-[#111111]"
                >
                  {copy.whatsappCta}
                </a>
              </div>
            )}
          </div>

          <p className="mt-8 text-xs leading-relaxed text-[#6B6B6B]">{copy.disclaimer}</p>
        </section>
      </div>
    </div>
  );
}
