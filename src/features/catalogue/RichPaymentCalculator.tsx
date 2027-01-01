'use client';

import { useEffect, useState } from 'react';
import { formatNumber } from '@/lib/currency';
import { FALLBACK_RATES } from '@/lib/constants';
import type { CurrencyCode, PaymentStep, RateTable } from '@/lib/types';
import type { ProgrammeLocale } from '@/lib/programmes';
import { convertAmount, paymentLines, trueCostQuote } from './payment-math';
import { catalogueCopy } from './copy';

const DISPLAY: CurrencyCode[] = ['MAD', 'AED', 'EUR'];

export function RichPaymentCalculator({
  locale,
  plan,
  price,
  currency,
  country,
  city
}: {
  locale: ProgrammeLocale;
  plan: PaymentStep[];
  price: number;
  currency: CurrencyCode;
  country: string;
  city: string;
}) {
  const t = catalogueCopy(locale);
  const [amount, setAmount] = useState(price);
  const [display, setDisplay] = useState<CurrencyCode>(currency === 'AED' || currency === 'EUR' ? currency : 'MAD');
  const [rates, setRates] = useState<RateTable>(FALLBACK_RATES);

  useEffect(() => {
    void fetch('/api/rates')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.rates) setRates(data.rates as RateTable);
      })
      .catch(() => undefined);
  }, []);

  const lines = paymentLines(plan, amount, locale);
  const quote = trueCostQuote(country, city, amount, currency);

  if (!plan.length && !price) return null;

  function show(value: number, from: CurrencyCode) {
    return `${formatNumber(convertAmount(value, from, display, rates), locale)} ${display}`;
  }

  return (
    <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{t.payment}</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {DISPLAY.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setDisplay(code)}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ${display === code ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
          >
            {code}
          </button>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="text-xs text-[#5C5852]">{t.from}</span>
        <input type="number" min={0} value={amount} onChange={(event) => setAmount(Number(event.target.value) || 0)} className="input mt-1" />
      </label>
      <ul className="mt-5 space-y-3">
        {lines.map((row) => (
          <li key={row.label} className="flex items-center justify-between gap-3 border-b border-[#E7E3DC] pb-3 text-sm">
            <span>
              {row.label} · {row.pct}%
            </span>
            <span className="font-semibold tabular-nums">{show(row.amount, currency)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{t.trueCost}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {quote.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span>{line.label[locale]}</span>
              <span className="tabular-nums">{show(line.amount, quote.currency)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm font-semibold tabular-nums">
          {show(quote.totalAcquisition, quote.currency)}
        </p>
        <p className="mt-2 text-xs leading-5 text-[#5C5852]">{quote.sourceNote[locale]}</p>
      </div>
    </section>
  );
}
