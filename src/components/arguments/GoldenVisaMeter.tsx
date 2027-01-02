'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { AnimatedFigure } from './AnimatedFigure';
import { GOLDEN_VISA_AED } from '@/components/simulator/calc';
import { RECEIPT_SOURCES } from '@/lib/arguments/receipt';
import { ARGUMENT_COPY, type ArgumentLocale } from './copy';

export function GoldenVisaMeter({
  locale,
  compact = false
}: {
  locale: ArgumentLocale;
  compact?: boolean;
}) {
  const t = ARGUMENT_COPY[locale];
  const [value, setValue] = useState(1_400_000);
  const progress = Math.min(1, value / GOLDEN_VISA_AED);
  const gap = Math.max(0, GOLDEN_VISA_AED - value);

  const body = (
    <div className="rounded-[32px] border border-line bg-white p-5 shadow-card md:p-8">
      <label className="block">
        <span className="text-xs font-semibold text-muted">{t.visaValue}</span>
        <input
          type="range"
          min={200_000}
          max={6_000_000}
          step={50_000}
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
          className="mt-3 w-full accent-[#1F7A4D]"
        />
        <span className="mt-2 block font-display text-4xl font-semibold tracking-tight">
          <AnimatedFigure value={value} locale={locale} /> AED
        </span>
      </label>
      <div className="mt-6 h-4 overflow-hidden rounded-full bg-[#FAF9F6]">
        <div className="h-full rounded-full bg-[#1F7A4D] transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="mt-4 text-sm text-muted">
        {gap > 0 ? (
          <>
            {t.visaGap} · <AnimatedFigure value={gap} locale={locale} /> AED
          </>
        ) : t.visaReached}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={RECEIPT_SOURCES.goldenVisa} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold">
          {t.visaSource}
        </a>
        <Link href="/golden-visa" prefetch={false} className="btn-primary">{t.visaEyebrow}</Link>
      </div>
    </div>
  );

  if (compact) return body;
  return (
    <section id="visa" className="scroll-mt-28 scroll-mb-28 px-4 py-12 pb-28 md:px-8 md:py-20 md:pb-20">
      <div className="mx-auto max-w-[1180px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt">{t.visaEyebrow}</p>
        <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,5vw,3.6rem)] font-semibold tracking-tight">
          {t.visaTitle} <em className="font-editorial">{t.visaAccent}</em>
        </h2>
        <div className="mt-8">{body}</div>
      </div>
    </section>
  );
}
