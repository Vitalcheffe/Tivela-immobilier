'use client';

import { useMemo, useState } from 'react';
import { formatNumber } from '@/lib/currency';
import type { PaymentStep } from '@/lib/types';
import { CALC_COPY } from '@/components/developments/copy';
import type { ProgrammeLocale } from '@/lib/programmes';

export function PaymentPlanCalculator({
  locale,
  plan,
  price,
  currency
}: {
  locale: ProgrammeLocale;
  plan: PaymentStep[];
  price: number;
  currency: string;
}) {
  const t = CALC_COPY[locale];
  const [amount, setAmount] = useState(price);
  const rows = useMemo(
    () =>
      plan.map((step) => ({
        label: locale === 'ar' ? step.label_ar : locale === 'en' ? step.label_en : step.label_fr,
        pct: step.pct,
        value: Math.round((amount * step.pct) / 100)
      })),
    [plan, amount, locale]
  );

  if (!plan.length) return null;

  return (
    <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{t.title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#5C5852]">{t.intro}</p>
      <label className="mt-5 block">
        <span className="field-label">{t.price}</span>
        <input
          type="number"
          min={0}
          value={amount}
          onChange={(event) => setAmount(Number(event.target.value) || 0)}
          className="input"
        />
      </label>
      <ul className="mt-5 space-y-3">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between gap-3 border-b border-[#E7E3DC] pb-3 text-sm">
            <span>
              {row.label} · {row.pct}%
            </span>
            <span className="font-semibold tabular-nums">
              {formatNumber(row.value, locale)} {currency}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-5 text-[#5C5852]">{t.note}</p>
    </section>
  );
}
