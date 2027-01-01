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
  city,
  slug,
  handover
}: {
  locale: ProgrammeLocale;
  plan: PaymentStep[];
  price: number;
  currency: CurrencyCode;
  country: string;
  city: string;
  slug?: string;
  handover?: string | null;
}) {
  const t = catalogueCopy(locale);
  const [amount, setAmount] = useState(price);
  const [amountText, setAmountText] = useState(formatNumber(price, locale));
  const [pdfReady, setPdfReady] = useState(false);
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
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={amountText}
          onChange={(event) => {
            const digits = event.target.value.replace(/[^\d]/g, '');
            const next = digits ? Number(digits) : 0;
            setAmount(next);
            setAmountText(digits === '' ? '' : formatNumber(next, locale));
          }}
          onBlur={() => setAmountText(formatNumber(amount, locale))}
          className="input mt-1 tabular-nums"
        />
      </label>
      <ol className="relative mt-6 space-y-0 border-s border-[#E7E3DC] ps-5">
        {lines.map((row, index) => (
          <li key={row.label} className="relative pb-5">
            <span className="absolute -start-[1.45rem] top-1 h-2.5 w-2.5 rounded-full bg-[#111111]" />
            <div className="flex items-center justify-between gap-3 text-sm">
              <span>
                {row.label} · {row.pct}%
                {plan[index]?.due ? ` · ${plan[index]?.due}` : handover && index === lines.length - 1 ? ` · ${handover}` : ''}
              </span>
              <span className="font-semibold tabular-nums">{show(row.amount, currency)}</span>
            </div>
          </li>
        ))}
      </ol>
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
      {slug ? (
        <form
          className="mt-5 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const fd = new FormData(event.currentTarget);
            void fetch(`/api/offplan-immersive/${slug}/schedule`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: String(fd.get('name') ?? ''),
                email: String(fd.get('email') ?? ''),
                phone: String(fd.get('phone') ?? ''),
                locale,
                price: amount
              })
            }).then(async (res) => {
              if (!res.ok) return;
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `${slug}-echeancier.pdf`;
              link.click();
              URL.revokeObjectURL(url);
              setPdfReady(true);
            });
          }}
        >
          <input name="name" required placeholder={t.name} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="email" required type="email" placeholder={t.email} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="phone" required placeholder={t.phone} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <button type="submit" className="min-h-11 rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            {t.pdf}
          </button>
          {pdfReady ? <p className="text-xs text-[#5C5852]">{t.download}</p> : null}
        </form>
      ) : null}
    </section>
  );
}
