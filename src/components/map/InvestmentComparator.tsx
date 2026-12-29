'use client';

import { useMemo, useState } from 'react';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { COPY } from './copy';
import {
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  ZONES,
  convertMad,
  convertToMad,
  formatInt,
  formatMoney,
  quoteAcquisition,
  tLocal,
  type CarteLocale,
  type PriceUnit
} from './zones';

interface ComparatorProps {
  locale: CarteLocale;
  unit: PriceUnit;
  zoneA: string;
  zoneB: string;
  budgetMad: number;
  onZoneA: (id: string) => void;
  onZoneB: (id: string) => void;
  onBudgetMad: (value: number) => void;
}

export function InvestmentComparator({
  locale,
  unit,
  zoneA,
  zoneB,
  budgetMad,
  onZoneA,
  onZoneB,
  onBudgetMad
}: ComparatorProps) {
  const copy = COPY[locale];
  const { rates } = useCurrency();
  const [copied, setCopied] = useState(false);
  const a = ZONES.find((z) => z.id === zoneA) ?? ZONES[0];
  const b = ZONES.find((z) => z.id === zoneB) ?? ZONES[ZONES.length - 1];
  const quoteA = useMemo(() => quoteAcquisition(a, budgetMad), [a, budgetMad]);
  const quoteB = useMemo(() => quoteAcquisition(b, budgetMad), [b, budgetMad]);
  const budgetDisplay = convertMad(budgetMad, unit, rates);
  const sliderMin = convertMad(BUDGET_MIN, unit, rates);
  const sliderMax = convertMad(BUDGET_MAX, unit, rates);
  const sliderStep = Math.max(1, Math.round(convertMad(BUDGET_STEP, unit, rates)));

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    url.searchParams.set('a', a.id);
    url.searchParams.set('b', b.id);
    url.searchParams.set('budget', String(budgetMad));
    return url.toString();
  }, [a.id, b.id, budgetMad]);

  async function copyLink() {
    const url = shareUrl || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(copy.copyLink, url);
    }
  }

  function shareWhatsApp() {
    const text = `${copy.share} — ${tLocal(a.name, locale)} vs ${tLocal(b.name, locale)} · ${formatMoney(budgetMad, unit, locale, rates)}\n${shareUrl || window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  const maxSurface = Math.max(quoteA.surfaceSqm, quoteB.surfaceSqm, 1);
  const maxTotal = Math.max(quoteA.total5yMad, quoteB.total5yMad, 1);

  return (
    <section id="comparateur" className="bg-surface">
      <div className="mx-auto max-w-site px-4 py-12 md:px-6 md:py-16">
        <p className="eyebrow">{copy.comparatorEyebrow}</p>
        <h2 className="mt-3 font-display text-3xl font-semibold md:text-4xl">{copy.comparatorTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">{copy.comparatorLead}</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <ZoneSelect label={copy.zoneA} locale={locale} value={a.id} onChange={onZoneA} />
          <ZoneSelect label={copy.zoneB} locale={locale} value={b.id} onChange={onZoneB} />
        </div>

        <div className="mt-6 rounded-card border border-line bg-white p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{copy.budget}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums" dir="ltr">{formatMoney(budgetMad, unit, locale, rates)}</p>
            </div>
            <p className="max-w-sm text-xs text-muted">{copy.budgetHint}</p>
          </div>
          <input
            type="range"
            min={sliderMin}
            max={sliderMax}
            step={sliderStep}
            value={budgetDisplay}
            onChange={(e) => onBudgetMad(convertToMad(Number(e.target.value), unit, rates))}
            className="mt-4 w-full accent-ink"
            aria-label={copy.budget}
          />
          <div className="mt-1 flex justify-between text-[11px] tabular-nums text-muted" dir="ltr">
            <span>{formatMoney(BUDGET_MIN, unit, locale, rates)}</span>
            <span>{formatMoney(BUDGET_MAX, unit, locale, rates)}</span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <QuoteCard quote={quoteA} locale={locale} unit={unit} copy={copy} rates={rates} maxSurface={maxSurface} maxTotal={maxTotal} accent="A" />
          <QuoteCard quote={quoteB} locale={locale} unit={unit} copy={copy} rates={rates} maxSurface={maxSurface} maxTotal={maxTotal} accent="B" />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {quoteA.surfaceSqm !== quoteB.surfaceSqm ? (
            <Badge>{copy.moreSurface}: {tLocal((quoteA.surfaceSqm > quoteB.surfaceSqm ? a : b).name, locale)}</Badge>
          ) : null}
          {a.netYield !== b.netYield ? (
            <Badge>{copy.higherYield}: {tLocal((a.netYield > b.netYield ? a : b).name, locale)}</Badge>
          ) : null}
          {quoteA.feeRate !== quoteB.feeRate ? (
            <Badge>{copy.lowerFees}: {tLocal((quoteA.feeRate < quoteB.feeRate ? a : b).name, locale)}</Badge>
          ) : null}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-line bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{copy.taxTitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">{copy.taxMa}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">{copy.taxAe}</p>
            <p className="mt-4 text-xs text-muted">{copy.feesMa}</p>
            <p className="mt-1 text-xs text-muted">{copy.feesAe}</p>
          </div>
          <div className="rounded-card border border-line bg-ink p-5 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C9B48A]">{copy.share}</p>
            <p className="mt-3 text-sm text-white/70">
              {tLocal(a.name, locale)} · {tLocal(b.name, locale)} · {formatMoney(budgetMad, unit, locale, rates)}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={shareWhatsApp} className="btn-primary bg-white text-ink hover:bg-[#F7F1E4]">
                {copy.whatsapp}
              </button>
              <button type="button" onClick={copyLink} className="btn-secondary border-white/20 bg-transparent text-white hover:border-white">
                {copied ? copy.copied : copy.copyLink}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ZoneSelect({
  label,
  locale,
  value,
  onChange
}: {
  label: string;
  locale: CarteLocale;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {ZONES.map((zone) => (
          <option key={zone.id} value={zone.id}>
            {tLocal(zone.name, locale)} — {tLocal(zone.cityName, locale)}
          </option>
        ))}
      </select>
    </label>
  );
}

function QuoteCard({
  quote,
  locale,
  unit,
  copy,
  rates,
  maxSurface,
  maxTotal,
  accent
}: {
  quote: ReturnType<typeof quoteAcquisition>;
  locale: CarteLocale;
  unit: PriceUnit;
  copy: (typeof COPY)[CarteLocale];
  rates: ReturnType<typeof useCurrency>['rates'];
  maxSurface: number;
  maxTotal: number;
  accent: string;
}) {
  const { zone } = quote;
  return (
    <article className="rounded-card border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
            {accent} · {tLocal(zone.cityName, locale)}
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{tLocal(zone.name, locale)}</h3>
        </div>
        <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold tabular-nums" dir="ltr">
          {formatInt(quote.feeRate * 100, locale, 1)}%
        </span>
      </div>

      <p className="mt-5 text-[11px] uppercase tracking-[0.14em] text-muted">{copy.surface}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums" dir="ltr">{formatInt(quote.surfaceSqm, locale, 1)} m²</p>
      <div className="mt-2 h-1.5 rounded-full bg-surface">
        <div className="h-full rounded-full bg-ink" style={{ width: `${(quote.surfaceSqm / maxSurface) * 100}%` }} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <Metric label={copy.purchase} value={formatMoney(quote.priceMad, unit, locale, rates)} />
        <Metric label={copy.fees} value={formatMoney(quote.feesMad, unit, locale, rates)} />
        <Metric label={copy.grossIncome} value={formatMoney(quote.grossAnnualMad, unit, locale, rates)} />
        <Metric label={copy.netYield} value={`${formatInt(zone.netYield, locale, 1)}%`} accent />
      </dl>

      <p className="mt-6 text-[11px] uppercase tracking-[0.14em] text-muted">{copy.projection}</p>
      <div className="mt-2 h-1.5 rounded-full bg-surface">
        <div className="h-full rounded-full bg-yield" style={{ width: `${(quote.total5yMad / maxTotal) * 100}%` }} />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <Metric label={copy.capital5y} value={formatMoney(quote.value5yMad, unit, locale, rates, true)} />
        <Metric label={copy.rent5y} value={formatMoney(quote.rent5yMad, unit, locale, rates, true)} />
        <Metric label={copy.total5y} value={formatMoney(quote.total5yMad, unit, locale, rates, true)} />
      </dl>
    </article>
  );
}

function Metric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</dt>
      <dd className={`mt-1 font-semibold tabular-nums ${accent ? 'text-yield' : ''}`} dir="ltr">{value}</dd>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold">{children}</span>;
}
