'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import { TrueCostCompare } from '@/components/simulator/TrueCostCompare';
import type { ZoneMedian } from '@/lib/data';
import { readVisitorIntent, writeVisitorIntent } from '@/lib/visitor-intent';
import { convert } from '@/lib/currency';
import { FALLBACK_RATES } from '@/lib/constants';
import type { RateTable } from '@/lib/types';
import {
  DEFAULT_MORTGAGE_RATE,
  GOLDEN_VISA_AED,
  clamp,
  computeCashflow,
  computeBorrowingCapacity,
  computeMortgage,
  computeNotaryFees,
  computeUaeFees,
  convertAmount,
  formatMoney,
  formatPct,
  type MoroccoCurrency,
  type SimulatorLocale,
  type SimulatorTab,
  type UaeEmirate
} from './calc';
import { SIMULATOR_COPY, emirateLabel, tabLabel } from './copy';

const TABS: SimulatorTab[] = ['notaire', 'credit', 'uae', 'cout'];
const EMIRATES: UaeEmirate[] = ['dubai', 'abudhabi', 'rak'];

export function RealEstateSimulator({
  locale,
  initialTab = 'notaire',
  zones = []
}: {
  locale: SimulatorLocale;
  initialTab?: SimulatorTab;
  zones?: ZoneMedian[];
}) {
  const copy = SIMULATOR_COPY[locale];
  const [tab, setTab] = useState<SimulatorTab>(initialTab);
  const [rates, setRates] = useState<RateTable>(FALLBACK_RATES);
  const [fx, setFx] = useState<MoroccoCurrency>('MAD');

  const [notaryPriceMad, setNotaryPriceMad] = useState(2_500_000);
  const [creditPriceMad, setCreditPriceMad] = useState(2_500_000);
  const [downPct, setDownPct] = useState(20);
  const [ratePct, setRatePct] = useState(DEFAULT_MORTGAGE_RATE);
  const [years, setYears] = useState(20);
  const [incomeMad, setIncomeMad] = useState(25_000);

  const [emirate, setEmirate] = useState<UaeEmirate>('dubai');
  const [uaePrice, setUaePrice] = useState(2_200_000);
  const [monthlyRent, setMonthlyRent] = useState(12_000);
  const [chargesPct, setChargesPct] = useState(8);

  const intentReady = useRef(false);

  useEffect(() => {
    const saved = readVisitorIntent();
    if (saved) {
      const mad = Math.round(convert(saved.budget, saved.currency, 'MAD'));
      if (mad > 0) {
        setNotaryPriceMad(mad);
        setCreditPriceMad(mad);
      }
    }
    intentReady.current = true;
  }, []);

  useEffect(() => {
    if (!intentReady.current) return;
    writeVisitorIntent({ budget: notaryPriceMad, currency: 'MAD' });
  }, [notaryPriceMad]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/rates')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { rates?: RateTable } | null) => {
        if (!cancelled && data?.rates) setRates(data.rates);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const notary = useMemo(() => computeNotaryFees(notaryPriceMad), [notaryPriceMad]);
  const mortgage = useMemo(
    () => computeMortgage(creditPriceMad, downPct, ratePct, years),
    [creditPriceMad, downPct, ratePct, years]
  );
  const capacity = useMemo(
    () => computeBorrowingCapacity(incomeMad, ratePct, years, downPct),
    [incomeMad, ratePct, years, downPct]
  );
  const uae = useMemo(() => computeUaeFees(emirate, uaePrice), [emirate, uaePrice]);
  const uaeMortgage = useMemo(() => computeMortgage(uaePrice, downPct, ratePct, years), [uaePrice, downPct, ratePct, years]);
  const cashflow = useMemo(
    () => computeCashflow(uaePrice, monthlyRent, chargesPct),
    [uaePrice, monthlyRent, chargesPct]
  );

  const moneyMa = (mad: number) =>
    formatMoney(convertAmount(mad, 'MAD', fx, rates), fx, locale);
  const moneyAe = (aed: number) => formatMoney(aed, 'AED', locale);

  const summary = useMemo(() => {
    const ma = (mad: number) => formatMoney(convertAmount(mad, 'MAD', fx, rates), fx, locale);
    const ae = (aed: number) => formatMoney(aed, 'AED', locale);
    if (tab === 'notaire') {
      return `${copy.tabNotaire}: ${ma(notary.priceMad)} · ${copy.totalFees} ${ma(notary.totalFees)} (${formatPct(notary.effectiveRate, locale)})`;
    }
    if (tab === 'credit') {
      return `${copy.tabCredit}: ${ma(mortgage.price)} · ${copy.monthly} ${ma(mortgage.monthly)} · ${copy.minIncome} ${ma(mortgage.minNetIncome)}`;
    }
    if (tab === 'cout') {
      return locale === 'en' ? 'Morocco and UAE acquisition cost' : locale === 'ar' ? 'تكلفة الاقتناء في المغرب والإمارات' : 'Coût d’acquisition Maroc et Émirats';
    }
    return `${copy.tabUae}: ${emirateLabel(copy, emirate)} · ${ae(uae.priceAed)} · ${copy.totalFees} ${ae(uae.totalFees)} · ${uae.goldenVisaEligible ? copy.goldenVisaOk : copy.goldenVisa}`;
  }, [tab, copy, notary, mortgage, uae, emirate, fx, rates, locale]);

  return (
    <div className="overflow-x-hidden pb-8">
      <header className="relative overflow-hidden border-b border-white/60">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,91,255,0.12),transparent_42%),radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.9),transparent_40%)]" />
        <div className="relative mx-auto max-w-editorial px-4 py-14 md:px-6 md:py-20">
          <p className="eyebrow">{copy.eyebrow}</p>
          <MixedHeading
            as="h1"
            before={copy.titleBefore}
            accent={copy.titleAccent}
            after={copy.titleAfter}
            className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.05] md:text-6xl"
          />
          <p className="mt-5 max-w-2xl text-base text-muted md:text-lg">{copy.subtitle}</p>
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted">{copy.disclaimer}</p>
        </div>
      </header>

      <section className="mx-auto max-w-editorial px-4 py-10 md:px-6 md:py-14">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.eyebrow}>
            {TABS.map((key) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(key)}
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${
                    active ? 'bg-ink text-white shadow-card' : 'bg-white text-ink border border-line hover:border-ink'
                  }`}
                >
                  {tabLabel(copy, key)}
                </button>
              );
            })}
          </div>
          {tab !== 'uae' ? (
            <div className="inline-flex rounded-full border border-line bg-white p-1">
              {(['MAD', 'EUR', 'AED'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setFx(code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold tabular-nums ${
                    fx === code ? 'bg-cobalt text-white' : 'text-muted'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className={tab === 'cout' ? 'mt-8' : 'mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]'}
          >
            {tab === 'notaire' ? (
              <>
                <div className="card p-6 md:p-8">
                  <p className="text-sm text-muted">{copy.notaireLead}</p>
                  <PriceField
                    label={copy.price}
                    value={fx === 'MAD' ? notaryPriceMad : convertAmount(notaryPriceMad, 'MAD', fx, rates)}
                    display={moneyMa(notaryPriceMad)}
                    min={fx === 'MAD' ? 200_000 : convertAmount(200_000, 'MAD', fx, rates)}
                    max={fx === 'MAD' ? 20_000_000 : convertAmount(20_000_000, 'MAD', fx, rates)}
                    step={fx === 'MAD' ? 10_000 : 1_000}
                    onChange={(value) =>
                      setNotaryPriceMad(
                        fx === 'MAD' ? value : convertAmount(value, fx, 'MAD', rates)
                      )
                    }
                  />
                  <dl className="mt-8 space-y-3">
                    <FeeRow label={copy.registration} hint={copy.registrationHint} value={moneyMa(notary.registration)} />
                    <FeeRow label={copy.conservation} hint={copy.conservationHint} value={moneyMa(notary.conservation)} />
                    <FeeRow label={copy.honoraires} hint={copy.honorairesHint} value={moneyMa(notary.honorairesHt)} />
                    <FeeRow label={copy.tva} value={moneyMa(notary.honorairesTva)} />
                    <FeeRow label={copy.certificat} value={moneyMa(notary.certificat)} />
                    <FeeRow label={copy.timbres} hint={copy.timbresHint} value={moneyMa(notary.timbresDebours)} />
                  </dl>
                  <div className="mt-8 rounded-card border border-cobalt/15 bg-cobalt-soft/70 p-5">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="mt-0.5 shrink-0 text-cobalt" size={18} />
                      <div>
                        <p className="text-sm font-semibold">{copy.retransferTitle}</p>
                        <p className="mt-2 text-sm leading-relaxed text-muted">{copy.retransferBody}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <ResultCard
                  kicker={copy.result}
                  title={copy.totalFees}
                  value={moneyMa(notary.totalFees)}
                  rows={[
                    { label: copy.price, value: moneyMa(notary.priceMad) },
                    { label: copy.totalAcquisition, value: moneyMa(notary.totalAcquisition) },
                    { label: copy.effectiveRate, value: formatPct(notary.effectiveRate, locale) }
                  ]}
                />
              </>
            ) : null}

            {tab === 'credit' ? (
              <>
                <div className="card p-6 md:p-8">
                  <p className="text-sm text-muted">{copy.creditLead}</p>
                  <PriceField
                    label={copy.price}
                    value={fx === 'MAD' ? creditPriceMad : convertAmount(creditPriceMad, 'MAD', fx, rates)}
                    display={moneyMa(creditPriceMad)}
                    min={fx === 'MAD' ? 200_000 : convertAmount(200_000, 'MAD', fx, rates)}
                    max={fx === 'MAD' ? 20_000_000 : convertAmount(20_000_000, 'MAD', fx, rates)}
                    step={fx === 'MAD' ? 10_000 : 1_000}
                    onChange={(value) =>
                      setCreditPriceMad(
                        fx === 'MAD' ? value : convertAmount(value, fx, 'MAD', rates)
                      )
                    }
                  />
                  <SliderField
                    label={copy.downPayment}
                    display={`${downPct}% · ${moneyMa(mortgage.downPayment)}`}
                    min={10}
                    max={70}
                    step={1}
                    value={downPct}
                    onChange={setDownPct}
                  />
                  <SliderField
                    label={copy.rate}
                    display={formatPct(ratePct / 100, locale)}
                    min={2}
                    max={8}
                    step={0.05}
                    value={ratePct}
                    onChange={setRatePct}
                  />
                  <SliderField
                    label={copy.duration}
                    display={`${years} ${copy.years}`}
                    min={7}
                    max={25}
                    step={1}
                    value={years}
                    onChange={setYears}
                  />
                  <PriceField
                    label={locale === 'en' ? 'Net monthly income' : locale === 'ar' ? 'الدخل الشهري الصافي' : 'Revenu net mensuel'}
                    value={fx === 'MAD' ? incomeMad : convertAmount(incomeMad, 'MAD', fx, rates)}
                    display={moneyMa(incomeMad)}
                    min={fx === 'MAD' ? 4_000 : convertAmount(4_000, 'MAD', fx, rates)}
                    max={fx === 'MAD' ? 400_000 : convertAmount(400_000, 'MAD', fx, rates)}
                    step={fx === 'MAD' ? 500 : 100}
                    onChange={(value) => setIncomeMad(fx === 'MAD' ? value : convertAmount(value, fx, 'MAD', rates))}
                  />
                  <p className="mt-5 text-xs leading-relaxed text-muted">{copy.mreHint}</p>
                </div>
                <ResultCard
                  kicker={copy.result}
                  title={copy.monthly}
                  value={moneyMa(mortgage.monthly)}
                  rows={[
                    { label: copy.loanAmount, value: moneyMa(mortgage.loan) },
                    { label: copy.totalInterest, value: moneyMa(mortgage.totalInterest) },
                    { label: copy.minIncome, value: moneyMa(mortgage.minNetIncome) },
                    {
                      label: locale === 'en' ? 'Borrowing capacity' : locale === 'ar' ? 'القدرة على الاقتراض' : 'Capacité d’emprunt',
                      value: moneyMa(capacity.maxPrice)
                    }
                  ]}
                  footnote={copy.minIncomeHint}
                />
              </>
            ) : null}

            {tab === 'uae' ? (
              <>
                <div className="card p-6 md:p-8">
                  <p className="text-sm text-muted">{copy.uaeLead}</p>
                  <label className="mt-6 block">
                    <span className="field-label">{copy.emirate}</span>
                    <select
                      className="input"
                      value={emirate}
                      onChange={(e) => setEmirate(e.target.value as UaeEmirate)}
                    >
                      {EMIRATES.map((key) => (
                        <option key={key} value={key}>
                          {emirateLabel(copy, key)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <PriceField
                    label={copy.price}
                    value={uaePrice}
                    display={moneyAe(uaePrice)}
                    min={300_000}
                    max={20_000_000}
                    step={10_000}
                    onChange={setUaePrice}
                  />
                  <dl className="mt-8 space-y-3">
                    <FeeRow label={copy.transferFee} value={moneyAe(uae.transferFee)} />
                    {uae.trusteeFee > 0 ? <FeeRow label={copy.trustee} value={moneyAe(uae.trusteeFee)} /> : null}
                    <FeeRow
                      label={locale === 'en' ? 'Indicative mortgage / month' : locale === 'ar' ? 'قسط تقديري / شهر' : 'Mensualité indicative'}
                      value={moneyAe(uaeMortgage.monthly)}
                    />
                    <FeeRow
                      label={locale === 'en' ? 'Cash needed incl. DLD' : locale === 'ar' ? 'النقد المطلوب مع رسوم الدائرة' : 'Apport + frais DLD'}
                      value={moneyAe(uaeMortgage.downPayment + uae.totalFees)}
                    />
                  </dl>

                  <div className="mt-8 rounded-card border border-line bg-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold">{copy.goldenVisa}</p>
                      {uae.goldenVisaEligible ? (
                        <span className="pill-mint">
                          <Check size={12} className="me-1" />
                          {copy.goldenVisaOk}
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-muted tabular-nums">
                          {copy.goldenVisaNeed.replace('{gap}', moneyAe(uae.goldenVisaGap))}
                        </span>
                      )}
                    </div>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
                      <div
                        className={`h-full rounded-full ${uae.goldenVisaEligible ? 'bg-yield' : 'bg-cobalt'}`}
                        style={{ width: `${Math.round(uae.goldenVisaProgress * 100)}%` }}
                      />
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-muted">{copy.goldenVisaHint}</p>
                    <p className="mt-1 text-xs tabular-nums text-muted">
                      {moneyAe(uae.priceAed)} / {moneyAe(GOLDEN_VISA_AED)}
                    </p>
                  </div>

                  <div className="mt-8 grid gap-4 md:grid-cols-2">
                    <PriceField
                      label={copy.rent}
                      value={monthlyRent}
                      display={moneyAe(monthlyRent)}
                      min={0}
                      max={200_000}
                      step={500}
                      onChange={setMonthlyRent}
                    />
                    <SliderField
                      label={copy.charges}
                      display={`${chargesPct} %`}
                      min={0}
                      max={30}
                      step={1}
                      value={chargesPct}
                      onChange={setChargesPct}
                    />
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted">{copy.taxNote}</p>
                </div>
                <ResultCard
                  kicker={copy.result}
                  title={copy.totalAcquisition}
                  value={moneyAe(uae.totalAcquisition)}
                  rows={[
                    { label: copy.totalFees, value: moneyAe(uae.totalFees) },
                    { label: copy.netCashflow, value: moneyAe(cashflow.netMonthly) },
                    { label: copy.netYield, value: formatPct(cashflow.netYield, locale) }
                  ]}
                />
              </>
            ) : null}

            {tab === 'cout' ? <TrueCostCompare locale={locale} zones={zones} /> : null}
          </motion.div>
        </AnimatePresence>
      </section>

      <section className="border-t border-white/70 bg-white/50">
        <div className="mx-auto max-w-editorial px-4 py-12 md:px-6">
          <h2 className="font-display text-3xl font-semibold">{copy.faqTitle}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {copy.faq.map((item) => (
              <article key={item.q} className="card p-6">
                <h3 className="text-base font-semibold">{item.q}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <LeadCapture locale={locale} summary={summary} />
    </div>
  );
}

function ResultCard({
  kicker,
  title,
  value,
  rows,
  footnote
}: {
  kicker: string;
  title: string;
  value: string;
  rows: { label: string; value: string }[];
  footnote?: string;
}) {
  return (
    <aside className="glass h-fit rounded-panel p-6 md:sticky md:top-24 md:p-8">
      <p className="eyebrow">{kicker}</p>
      <p className="mt-4 text-sm text-muted">{title}</p>
      <p className="mt-2 font-display text-4xl font-semibold tabular-nums tracking-tight">{value}</p>
      <dl className="mt-8 space-y-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 border-t border-white/70 pt-4">
            <dt className="text-sm text-muted">{row.label}</dt>
            <dd className="text-sm font-semibold tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      {footnote ? <p className="mt-6 text-xs leading-relaxed text-muted">{footnote}</p> : null}
    </aside>
  );
}

function FeeRow({ label, hint, value }: { label: string; hint?: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line/80 pb-3">
      <div>
        <dt className="text-sm font-medium">{label}</dt>
        {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      </div>
      <dd className="shrink-0 text-sm font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function PriceField({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="mt-6 block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="field-label mb-0">{label}</span>
        <span className="text-sm font-semibold tabular-nums">{display}</span>
      </span>
      <input
        className="input mt-2 tabular-nums"
        type="number"
        min={min}
        max={max}
        step={step}
        value={Math.round(value)}
        onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
      />
      <input
        className="mt-3 w-full accent-cobalt"
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamp(value, min, max)}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function SliderField({
  label,
  display,
  min,
  max,
  step,
  value,
  onChange
}: {
  label: string;
  display: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="mt-6 block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="field-label mb-0">{label}</span>
        <span className="text-sm font-semibold tabular-nums">{display}</span>
      </span>
      <input
        className="mt-3 w-full accent-cobalt"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function LeadCapture({ locale, summary }: { locale: SimulatorLocale; summary: string }) {
  const copy = SIMULATOR_COPY[locale];
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const email = String(fd.get('email') || '').trim();
    setBusy(true);
    setError(false);
    try {
      const interest = `source:simulator · ${summary}`.slice(0, 600);
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(fd.get('name') || '').trim(),
          phone: String(fd.get('phone') || '').trim() || null,
          email: email || null,
          interest,
          source: 'whatsapp'
        })
      });
      if (!res.ok) throw new Error('lead_failed');
      setSent(true);
      form.reset();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-editorial px-4 py-12 md:px-6 md:pb-20">
      <div className="glass overflow-hidden rounded-panel px-6 py-10 md:px-10 md:py-12">
        <p className="eyebrow">{copy.summaryLabel}</p>
        <h2 className="mt-3 max-w-3xl font-display text-3xl font-semibold leading-tight md:text-4xl">{copy.ctaTitle}</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{copy.ctaBody}</p>
        <p className="mt-4 text-sm tabular-nums text-ink">{summary}</p>

        {sent ? (
          <div className="mt-8 flex items-center gap-3 rounded-card bg-yield-soft px-5 py-4">
            <Check className="text-yield" />
            <p>{copy.success}</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 grid gap-3 md:grid-cols-2">
            <input name="name" required minLength={2} placeholder={copy.name} className="input" autoComplete="name" />
            <input name="phone" required minLength={6} type="tel" placeholder={copy.phone} className="input" autoComplete="tel" />
            <input name="email" type="email" placeholder={copy.email} className="input md:col-span-2" autoComplete="email" />
            {error ? <p className="text-sm text-peach md:col-span-2">{copy.error}</p> : null}
            <button type="submit" disabled={busy} className="btn-cobalt md:col-span-2 disabled:opacity-50">
              {busy ? copy.sending : copy.submit}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
