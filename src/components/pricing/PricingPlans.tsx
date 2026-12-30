'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Check } from 'lucide-react';
import { PRICING_COPY } from '@/components/pricing/copy';
import { UpgradeModal, type UpgradeIntent } from '@/components/pricing/UpgradeModal';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import {
  ADDON_PLANS,
  AGENCE_PRO_MONTHLY_MAD,
  DEFAULT_COMMISSION_RATE,
  DEFAULT_SALE_PRICE_MAD,
  PRICING_CURRENCIES,
  PRICING_PLANS,
  asPricingLocale,
  billedMad,
  displayMonthlyMad,
  formatPlanAmount,
  isPricingCurrency,
  yearsCoveredByCommission,
  type BillingInterval,
  type PlanId,
  type PricingCurrency
} from '@/lib/pricing';

export function PricingPlans() {
  const locale = asPricingLocale(useLocale());
  const copy = PRICING_COPY[locale];
  const { rates, code, setCode } = useCurrency();
  const [billing, setBilling] = useState<BillingInterval>('monthly');
  const [currency, setCurrency] = useState<PricingCurrency>(isPricingCurrency(code) ? code : 'MAD');
  const [salePriceMad, setSalePriceMad] = useState(DEFAULT_SALE_PRICE_MAD);
  const [commissionPct, setCommissionPct] = useState(DEFAULT_COMMISSION_RATE * 100);
  const [intent, setIntent] = useState<UpgradeIntent | null>(null);

  useEffect(() => {
    if (isPricingCurrency(code)) setCurrency(code);
  }, [code]);

  const annualProMad = billedMad(
    { id: 'agence_pro', monthlyMad: AGENCE_PRO_MONTHLY_MAD, onceMad: null, recommended: true, seats: 5, subscription: true },
    'annual'
  );
  const years = yearsCoveredByCommission(salePriceMad, commissionPct / 100, annualProMad);

  function chooseCurrency(next: PricingCurrency) {
    setCurrency(next);
    setCode(next);
  }

  function openPlan(plan: PlanId, nextInterval: BillingInterval) {
    setIntent({ plan, interval: nextInterval, currency });
  }

  return (
    <div className="space-y-16">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="inline-flex rounded-full border border-line bg-surface p-1">
          {(['monthly', 'annual'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setBilling(value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                billing === value ? 'bg-ink text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {value === 'monthly' ? copy.monthly : `${copy.annual} ${copy.annualSave}`}
            </button>
          ))}
        </div>
        <div className="inline-flex items-center gap-2" role="group" aria-label={copy.currency}>
          {PRICING_CURRENCIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => chooseCurrency(item)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums ${
                currency === item ? 'border-ink bg-ink text-white' : 'border-line text-muted hover:border-ink hover:text-ink'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {PRICING_PLANS.map((plan) => {
          const planCopy = copy.plans[plan.id];
          const monthlyMad = displayMonthlyMad(plan, billing);
          return (
            <article
              key={plan.id}
              className={`flex flex-col rounded-card border p-6 ${
                plan.recommended ? 'border-ink bg-ink text-white shadow-lift' : 'border-line bg-white'
              }`}
            >
              <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${plan.recommended ? 'text-white/70' : 'text-muted'}`}>
                {plan.recommended ? copy.recommended : planCopy.name}
              </p>
              <h2 className="mt-3 text-xl font-semibold tracking-tight">{planCopy.name}</h2>
              <p className={`mt-2 text-sm leading-relaxed ${plan.recommended ? 'text-white/70' : 'text-muted'}`}>{planCopy.pitch}</p>
              <p className="mt-6 text-3xl font-semibold tabular-nums tracking-tight">
                {formatPlanAmount(monthlyMad, currency, locale, rates)}
                <span className={`ms-1 text-sm font-medium ${plan.recommended ? 'text-white/70' : 'text-muted'}`}>{copy.perMonth}</span>
              </p>
              {billing === 'annual' ? (
                <p className={`mt-1 text-xs tabular-nums ${plan.recommended ? 'text-white/60' : 'text-muted'}`}>
                  {copy.billedAnnual} · {formatPlanAmount(billedMad(plan, 'annual'), currency, locale, rates)}
                </p>
              ) : (
                <p className={`mt-1 text-xs ${plan.recommended ? 'text-white/60' : 'text-muted'}`}>{copy.monthly}</p>
              )}
              <ul className="mt-6 flex-1 space-y-2.5">
                {planCopy.features.map((feature) => (
                  <li key={feature} className="flex gap-2 text-sm leading-relaxed">
                    <Check size={16} className={`mt-0.5 shrink-0 ${plan.recommended ? 'text-white' : 'text-yield'}`} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => openPlan(plan.id, billing)}
                className={`mt-8 ${plan.recommended ? 'btn bg-white text-ink hover:bg-surface' : 'btn-primary'}`}
              >
                {planCopy.cta}
              </button>
            </article>
          );
        })}
      </div>

      <section className="rounded-card border border-line bg-surface p-6 md:p-8">
        <p className="eyebrow">{copy.addonsEyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight">{copy.addonsTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{copy.addonsLead}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {ADDON_PLANS.map((plan) => {
            const planCopy = copy.plans[plan.id];
            return (
              <article key={plan.id} className="rounded-card border border-line bg-white p-6">
                <h3 className="text-xl font-semibold tracking-tight">{planCopy.name}</h3>
                <p className="mt-2 text-sm text-muted">{planCopy.pitch}</p>
                <p className="mt-5 text-3xl font-semibold tabular-nums">
                  {formatPlanAmount(plan.onceMad ?? 0, currency, locale, rates)}
                  <span className="ms-2 text-sm font-medium text-muted">{copy.oneShot}</span>
                </p>
                <ul className="mt-5 space-y-2">
                  {planCopy.features.map((feature) => (
                    <li key={feature} className="flex gap-2 text-sm">
                      <Check size={16} className="mt-0.5 shrink-0 text-yield" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => openPlan(plan.id, 'once')} className="btn-secondary mt-6">
                  {planCopy.cta}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-card border border-line p-6 md:p-8">
        <p className="eyebrow">{copy.roiEyebrow}</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight">{copy.roiTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{copy.roiLead}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <label className="block">
              <span className="field-label">{copy.roiPrice}</span>
              <input
                type="range"
                min={3_000_000}
                max={20_000_000}
                step={100_000}
                value={salePriceMad}
                onChange={(event) => setSalePriceMad(Number(event.target.value))}
                className="w-full accent-ink"
              />
              <span className="mt-2 block text-sm font-semibold tabular-nums">{formatPlanAmount(salePriceMad, currency, locale, rates)}</span>
            </label>
            <label className="block">
              <span className="field-label">{copy.roiRate}</span>
              <input
                type="range"
                min={1.5}
                max={4}
                step={0.1}
                value={commissionPct}
                onChange={(event) => setCommissionPct(Number(event.target.value))}
                className="w-full accent-ink"
              />
              <span className="mt-2 block text-sm font-semibold tabular-nums">{commissionPct.toFixed(1)}%</span>
            </label>
          </div>
          <div className="rounded-card bg-ink p-6 text-white">
            <p className="text-sm text-white/70">{copy.roiResult}</p>
            <p className="mt-3 text-5xl font-semibold tabular-nums tracking-tight">{years.toFixed(1)}</p>
            <p className="mt-2 text-sm text-white/70">{copy.roiYears}</p>
            <p className="mt-6 text-xs tabular-nums text-white/50">
              {formatPlanAmount(Math.round(salePriceMad * (commissionPct / 100)), currency, locale, rates)} ·{' '}
              {formatPlanAmount(annualProMad, currency, locale, rates)} / {copy.annual.toLowerCase()}
            </p>
          </div>
        </div>
      </section>

      <section>
        <p className="eyebrow">{copy.faqEyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight">{copy.faqTitle}</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {copy.faq.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="cursor-pointer list-none text-base font-semibold tracking-tight">{item.q}</summary>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <UpgradeModal open={Boolean(intent)} intent={intent} onClose={() => setIntent(null)} />
    </div>
  );
}
