'use client';

import { useMemo, useState } from 'react';
import {
  CALCULATOR_PLANS,
  computePaymentPlan,
  nativeCurrency,
  startingPriceNative,
  type CalculatorPlanId,
  type Development,
  type DevLocale
} from '@/data/developments';
import { formatNumber } from '@/lib/currency';
import { CALC_COPY } from '@/components/developments/copy';

const DEPOSITS = [10, 15, 20] as const;

export function PaymentPlanCalculator({ locale, development }: { locale: DevLocale; development: Development }) {
  const t = CALC_COPY[locale];
  const currency = nativeCurrency(development.market);
  const minPrice = startingPriceNative(development);
  const maxPrice = Math.round(minPrice * 1.85);
  const defaultPlan: CalculatorPlanId =
    development.paymentPlan === '70/30' || development.paymentPlan === '80/20' ? development.paymentPlan : '60/40';

  const [price, setPrice] = useState(minPrice);
  const [plan, setPlan] = useState<CalculatorPlanId>(defaultPlan);
  const [deposit, setDeposit] = useState<(typeof DEPOSITS)[number]>(development.market === 'AE' ? 10 : 20);

  const breakdown = useMemo(
    () => computePaymentPlan(price, plan, deposit, development.market),
    [price, plan, deposit, development.market]
  );

  function money(amount: number, code: 'MAD' | 'AED' = currency) {
    return `${formatNumber(amount, locale)} ${code}`;
  }

  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card md:p-6">
      <p className="eyebrow">{t.title}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{t.intro}</p>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <label className="block md:col-span-3">
          <span className="field-label">{t.price}</span>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="range"
              min={minPrice}
              max={maxPrice}
              step={10_000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full min-w-0 accent-ink"
            />
            <input
              type="number"
              min={minPrice}
              max={maxPrice}
              step={10_000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value) || minPrice)}
              className="input w-full tabular-nums sm:w-44"
              dir="ltr"
            />
          </div>
          <p className="mt-2 text-sm font-semibold tabular-nums" dir="ltr">
            {money(price)}
          </p>
        </label>

        <fieldset>
          <legend className="field-label">{t.plan}</legend>
          <div className="flex flex-wrap gap-2">
            {CALCULATOR_PLANS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setPlan(id)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                  plan === id ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="md:col-span-2">
          <legend className="field-label">{t.deposit}</legend>
          <div className="flex flex-wrap gap-2">
            {DEPOSITS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setDeposit(pct)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold tabular-nums ${
                  deposit === pct ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink'
                }`}
              >
                {pct} %
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <Metric label={`${t.booking} · ${breakdown.bookingPct} %`} value={money(breakdown.booking)} />
        <Metric label={`${t.construction} · ${breakdown.constructionPct} %`} value={money(breakdown.construction)} />
        <Metric label={`${t.handover} · ${breakdown.handoverPct} %`} value={money(breakdown.handover)} />
      </dl>

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{t.fees}</p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <Metric label={t.morocco} value={money(breakdown.moroccoFee, 'MAD')} />
          <Metric label={t.dubai} value={money(breakdown.dubaiFee, 'AED')} />
          <Metric label={t.allInMa} value={money(breakdown.moroccoAllIn, 'MAD')} />
          <Metric label={t.allInAe} value={money(breakdown.dubaiAllIn, 'AED')} />
        </dl>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted">{t.note}</p>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-base font-semibold tabular-nums" dir="ltr">
        {value}
      </dd>
    </div>
  );
}
