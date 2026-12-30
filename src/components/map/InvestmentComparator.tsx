'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import { COPY, feeCopy } from './copy';
import {
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  COMPARE_PRESETS,
  ZONES,
  convertMad,
  convertToMad,
  formatInt,
  formatMoney,
  quoteAcquisition,
  tLocal,
  zonePlace,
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
  const quoteA = useMemo(() => (a ? quoteAcquisition(a, budgetMad) : null), [a, budgetMad]);
  const quoteB = useMemo(() => (b ? quoteAcquisition(b, budgetMad) : null), [b, budgetMad]);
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
    url.searchParams.set('hub', 'compare');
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

  if (!a || !b || !quoteA || !quoteB) {
    return (
      <section id="comparateur" className="px-4 py-10 md:px-6">
        <p className="mx-auto max-w-[1180px] rounded-[28px] border border-[#E7E3DC] bg-white p-6 text-sm text-[#5C5852]">
          {locale === 'en' ? 'No market zone is published yet.' : locale === 'ar' ? 'لا منطقة سوق منشورة بعد.' : 'Aucune zone de marché n’est encore publiée.'}
        </p>
      </section>
    );
  }

  const maxSurface = Math.max(quoteA.surfaceSqm, quoteB.surfaceSqm, 1);
  const maxTotal = Math.max(quoteA.total5yMad, quoteB.total5yMad, 1);

  return (
    <section id="comparateur" className="scroll-mt-32 px-4 py-8 md:px-6 md:py-12">
      <div className="mx-auto max-w-[1180px]">
        <p className="eyebrow">{copy.comparatorEyebrow}</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          {locale === 'ar' ? (
            <>
              العائد الصافي، <em className="font-editorial text-cobalt">الرسوم والضريبة</em>
            </>
          ) : locale === 'en' ? (
            <>
              Net yield, <em className="font-editorial text-cobalt">fees and tax</em>
            </>
          ) : (
            <>
              Rendement net, <em className="font-editorial text-cobalt">frais et fiscalité</em>
            </>
          )}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">{copy.comparatorLead}</p>

        <div className="mt-6 flex flex-wrap gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted self-center">{copy.presets}</span>
          {COMPARE_PRESETS.map((preset) => (
            <button
              key={`${preset.a}-${preset.b}`}
              type="button"
              onClick={() => {
                onZoneA(preset.a);
                onZoneB(preset.b);
              }}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold hover:border-ink"
            >
              {tLocal(preset.label, locale)}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <ZoneSelect label={copy.zoneA} locale={locale} value={a.id} onChange={onZoneA} />
          <ZoneSelect label={copy.zoneB} locale={locale} value={b.id} onChange={onZoneB} />
        </div>

        <div className="mt-6 rounded-[28px] bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{copy.budget}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums" dir="ltr">
                {formatMoney(budgetMad, unit, locale, rates)}
              </p>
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
            className="mt-4 w-full accent-cobalt"
            aria-label={copy.budget}
            dir="ltr"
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
            <Badge>
              {copy.moreSurface}: {tLocal((quoteA.surfaceSqm > quoteB.surfaceSqm ? a : b).name, locale)}
            </Badge>
          ) : null}
          {a.netYield !== b.netYield ? (
            <Badge>
              {copy.higherYield}: {tLocal((a.netYield > b.netYield ? a : b).name, locale)}
            </Badge>
          ) : null}
          {quoteA.feeRate !== quoteB.feeRate ? (
            <Badge>
              {copy.lowerFees}: {tLocal((quoteA.feeRate < quoteB.feeRate ? a : b).name, locale)}
            </Badge>
          ) : null}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-[28px] bg-white p-5 shadow-card">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{copy.taxTitle}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">{copy.taxMa}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">{copy.taxAe}</p>
            <p className="mt-4 text-xs text-muted">{copy.feesMa}</p>
            <p className="mt-1 text-xs text-muted">{copy.feesDubai}</p>
            <p className="mt-1 text-xs text-muted">{copy.feesAbuDhabi}</p>
            <p className="mt-1 text-xs text-muted">{copy.feesRak}</p>
            <p className="mt-1 text-xs text-muted">{copy.feesSharjah}</p>
          </div>
          <div className="rounded-[28px] bg-ink p-5 text-white shadow-lift">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cobalt-soft">{copy.share}</p>
            <p className="mt-3 text-sm text-white/70">
              {tLocal(a.name, locale)} · {tLocal(b.name, locale)} · {formatMoney(budgetMad, unit, locale, rates)}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={shareWhatsApp} className="btn-primary bg-white text-ink hover:bg-canvas">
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
  const morocco = ZONES.filter((z) => z.market === 'MA');
  const uae = ZONES.filter((z) => z.market === 'AE');
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <optgroup label={locale === 'ar' ? 'المغرب' : locale === 'en' ? 'Morocco' : 'Maroc'}>
          {morocco.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {tLocal(zone.name, locale)} — {tLocal(zone.cityName, locale)}
            </option>
          ))}
        </optgroup>
        <optgroup label={locale === 'ar' ? 'الإمارات' : locale === 'en' ? 'UAE' : 'Émirats Arabes Unis'}>
          {uae.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {tLocal(zone.name, locale)} — {zonePlace(zone, locale)}
            </option>
          ))}
        </optgroup>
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
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      className="rounded-[28px] bg-white p-5 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
            {accent} · {zonePlace(zone, locale)}
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{tLocal(zone.name, locale)}</h3>
        </div>
        <span className="rounded-full bg-cobalt-soft px-2.5 py-1 text-[11px] font-semibold tabular-nums text-cobalt" dir="ltr">
          {formatInt(quote.feeRate * 100, locale, 1)}%
        </span>
      </div>

      <p className="mt-5 text-[11px] uppercase tracking-[0.14em] text-muted">{copy.surface}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums" dir="ltr">
        {formatInt(quote.surfaceSqm, locale, 1)} m²
      </p>
      <div className="mt-2 h-1.5 rounded-full bg-canvas">
        <div className="h-full rounded-full bg-ink" style={{ width: `${(quote.surfaceSqm / maxSurface) * 100}%` }} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <Metric label={copy.purchase} value={formatMoney(quote.priceMad, unit, locale, rates)} />
        <Metric label={copy.fees} value={formatMoney(quote.feesMad, unit, locale, rates)} />
        <Metric label={copy.grossIncome} value={formatMoney(quote.grossAnnualMad, unit, locale, rates)} />
        <Metric label={copy.netYield} value={`${formatInt(zone.netYield, locale, 1)}%`} accent />
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-muted">{feeCopy(copy, zone)}</p>

      <p className="mt-6 text-[11px] uppercase tracking-[0.14em] text-muted">{copy.projection}</p>
      <div className="mt-2 h-1.5 rounded-full bg-canvas">
        <div className="h-full rounded-full bg-yield" style={{ width: `${(quote.total5yMad / maxTotal) * 100}%` }} />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <Metric label={copy.capital5y} value={formatMoney(quote.value5yMad, unit, locale, rates, true)} />
        <Metric label={copy.rent5y} value={formatMoney(quote.rent5yMad, unit, locale, rates, true)} />
        <Metric label={copy.total5y} value={formatMoney(quote.total5yMad, unit, locale, rates, true)} />
      </dl>
    </motion.article>
  );
}

function Metric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</dt>
      <dd className={`mt-1 font-semibold tabular-nums ${accent ? 'text-yield' : ''}`} dir="ltr">
        {value}
      </dd>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold">{children}</span>;
}
