'use client';

import { useMemo, useState } from 'react';
import { formatNumber } from '@/lib/currency';
import { emirateReceipt, type ReceiptEmirate } from '@/lib/fees/emirates';

const NAMES: Record<ReceiptEmirate, { fr: string; en: string }> = {
  'abu-dhabi': { fr: 'Abu Dhabi', en: 'Abu Dhabi' },
  sharjah: { fr: 'Charjah', en: 'Sharjah' },
  ajman: { fr: 'Ajman', en: 'Ajman' },
  'umm-al-quwain': { fr: 'Umm Al Quwain', en: 'Umm Al Quwain' },
  'ras-al-khaimah': { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah' },
  fujairah: { fr: 'Fujaïrah', en: 'Fujairah' }
};

export function EmirateFeeReceipt({
  locale,
  emirate,
  initialPrice = 1_200_000
}: {
  locale: 'fr' | 'en';
  emirate: ReceiptEmirate;
  initialPrice?: number;
}) {
  const [price, setPrice] = useState(initialPrice);
  const receipt = useMemo(() => emirateReceipt(emirate, price), [emirate, price]);
  if (!receipt) return null;
  const name = NAMES[emirate][locale];

  return (
    <article className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
        {locale === 'fr' ? `Reçu ${name}` : `${name} receipt`}
      </p>
      <label className="mt-4 block">
        <span className="text-sm text-[#5C5852]">{locale === 'fr' ? `Prix à ${name}` : `Price in ${name}`}</span>
        <p className="mt-1 font-display text-3xl tracking-tight">
          {formatNumber(price, locale)} <span className="text-base text-[#5C5852]">AED</span>
        </p>
        <input
          type="range"
          min={300_000}
          max={8_000_000}
          step={25_000}
          value={price}
          onChange={(event) => setPrice(Number(event.target.value))}
          className="mt-3 w-full"
          aria-label={locale === 'fr' ? `Prix à ${name}` : `Price in ${name}`}
        />
      </label>
      <ol className="mt-4 space-y-2 border-t border-dashed border-[#E7E3DC] pt-4">
        {receipt.lines.map((line) => (
          <li key={line.id} className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-[#5C5852]">{line.label[locale]}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {formatNumber(Math.round(line.amount), locale)} AED
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-[#E7E3DC] pt-3 text-sm">
        <span>{locale === 'fr' ? 'Frais' : 'Fees'}</span>
        <span className="font-semibold tabular-nums">{formatNumber(Math.round(receipt.fees), locale)} AED</span>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <span className="font-semibold">{locale === 'fr' ? 'Total indicatif' : 'Indicative total'}</span>
        <span className="font-display text-2xl tracking-tight tabular-nums">
          {formatNumber(Math.round(receipt.total), locale)} AED
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-[#736E66]">{receipt.note[locale]}</p>
      <p className="mt-2 text-xs leading-5 text-[#736E66]">
        {receipt.source} · {receipt.dated}
      </p>
      <a href={receipt.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold">
        {locale === 'fr' ? 'Source officielle' : 'Official source'}
      </a>
    </article>
  );
}
