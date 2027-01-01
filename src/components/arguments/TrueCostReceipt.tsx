'use client';

import { useMemo, useState } from 'react';
import { dubaiReceipt, moroccoReceipt, RECEIPT_SOURCES } from '@/lib/arguments/receipt';
import { ARGUMENT_COPY, type ArgumentLocale } from './copy';
import { AnimatedFigure } from './AnimatedFigure';
import { ModuleFrame } from './ModuleFrame';

const LINE_LABEL: Record<string, keyof (typeof ARGUMENT_COPY)['fr']> = {
  registration: 'registration',
  conservation: 'conservation',
  honoraires: 'honoraires',
  certificat: 'certificat',
  timbres: 'timbres',
  transfer: 'transfer',
  title: 'titleDeed',
  trustee: 'trustee'
};

export function TrueCostReceipt({
  locale,
  compact = false,
  initialMa = 2_500_000,
  initialAe = 1_800_000
}: {
  locale: ArgumentLocale;
  compact?: boolean;
  initialMa?: number;
  initialAe?: number;
}) {
  const t = ARGUMENT_COPY[locale];
  const [priceMa, setPriceMa] = useState(initialMa);
  const [priceAe, setPriceAe] = useState(initialAe);
  const ma = useMemo(() => moroccoReceipt(priceMa), [priceMa]);
  const ae = useMemo(() => dubaiReceipt(priceAe), [priceAe]);

  const body = (
    <div className="grid gap-4 lg:grid-cols-2">
      <ReceiptCard
        locale={locale}
        title={t.receiptMa}
        priceLabel={t.priceMa}
        currency="MAD"
        price={priceMa}
        min={400_000}
        max={12_000_000}
        step={50_000}
        onPrice={setPriceMa}
        lines={ma.lines}
        fees={ma.fees}
        total={ma.total}
        accent="bg-cobalt"
      />
      <ReceiptCard
        locale={locale}
        title={t.receiptAe}
        priceLabel={t.priceAe}
        currency="AED"
        price={priceAe}
        min={300_000}
        max={8_000_000}
        step={25_000}
        onPrice={setPriceAe}
        lines={ae.lines}
        fees={ae.fees}
        total={ae.total}
        accent="bg-[#E24B7A]"
      />
      <div className="flex flex-wrap gap-2 lg:col-span-2">
        <a href={RECEIPT_SOURCES.moroccoRegistration} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-xs font-semibold">{t.sourceDgi}</a>
        <a href={RECEIPT_SOURCES.moroccoLandRegistry} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-xs font-semibold">{t.sourceAncfcc}</a>
        <a href={RECEIPT_SOURCES.dubaiTransfer} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-xs font-semibold">{t.sourceDld}</a>
      </div>
    </div>
  );

  if (compact) return body;
  return (
    <ModuleFrame id="cout" eyebrow={t.costEyebrow} title={t.costTitle} accent={t.costAccent}>
      {body}
    </ModuleFrame>
  );
}

function ReceiptCard({
  locale,
  title,
  priceLabel,
  currency,
  price,
  min,
  max,
  step,
  onPrice,
  lines,
  fees,
  total,
  accent
}: {
  locale: ArgumentLocale;
  title: string;
  priceLabel: string;
  currency: string;
  price: number;
  min: number;
  max: number;
  step: number;
  onPrice: (value: number) => void;
  lines: { id: string; amount: number; official: boolean }[];
  fees: number;
  total: number;
  accent: string;
}) {
  const t = ARGUMENT_COPY[locale];
  return (
    <article className="overflow-hidden rounded-[32px] border border-line bg-white shadow-card">
      <div className={`h-1.5 ${accent}`} />
      <div className="p-4 pb-6 md:p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{title}</p>
        <label className="mt-4 block">
          <span className="sr-only">{priceLabel}</span>
          <p className="font-display text-[clamp(2rem,6vw,3.2rem)] font-semibold tracking-tight">
            <AnimatedFigure value={price} locale={locale} />
            <span className="ms-2 text-lg text-muted">{currency}</span>
          </p>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={price}
            onChange={(event) => onPrice(Number(event.target.value))}
            className="tivela-range mt-4 w-full"
            aria-label={priceLabel}
          />
        </label>
        <ol className="mt-5 space-y-2 border-t border-dashed border-line pt-4">
          {lines.map((line, index) => (
            <li key={line.id} className="receipt-line flex items-baseline justify-between gap-3 text-sm" style={{ animationDelay: `${index * 90}ms` }}>
              <span className="min-w-0 text-muted">
                {t[LINE_LABEL[line.id]]}
                {line.official ? '' : ' *'}
              </span>
              <span className="shrink-0 whitespace-nowrap font-semibold">
                <AnimatedFigure value={Math.round(line.amount)} locale={locale} /> {currency}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-line pt-3 text-sm">
          <span>{t.fees}</span>
          <span className="shrink-0 whitespace-nowrap font-semibold">
            <AnimatedFigure value={Math.round(fees)} locale={locale} /> {currency}
          </span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3 pb-2">
          <span className="font-semibold">{t.total}</span>
          <span className="shrink-0 whitespace-nowrap font-display text-[clamp(1.45rem,4vw,2.2rem)] font-semibold tracking-tight">
            <AnimatedFigure value={Math.round(total)} locale={locale} /> {currency}
          </span>
        </div>
      </div>
    </article>
  );
}
