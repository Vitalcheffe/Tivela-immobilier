'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { convert, formatNumber } from '@/lib/currency';
import { LocaleNumberField } from '@/components/ui/LocaleNumberField';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';

type Locale = 'fr' | 'en' | 'ar';

export function ZoneBudgetCalculator({
  locale,
  slug,
  medianPricePerSqm,
  currency,
  sampleCount,
  source,
  observation,
  bandNote,
  initialBudget
}: {
  locale: Locale;
  slug: string;
  medianPricePerSqm: number;
  currency: 'MAD' | 'AED';
  sampleCount: number;
  source: string | null;
  observation?: string | null;
  bandNote?: string | null;
  initialBudget: number;
}) {
  const { code, rates } = useCurrency();
  const start = initialBudget > 0 ? initialBudget : Math.round(convert(medianPricePerSqm * 100, currency, code, rates));
  const [budget, setBudget] = useState(start);
  const price = medianInCurrency({ medianPricePerSqm, currency }, code, rates);
  const area = useMemo(() => areaForBudget(budget, code, { medianPricePerSqm, currency }, rates), [budget, code, currency, medianPricePerSqm, rates]);

  return (
    <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
      <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-card backdrop-blur md:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{locale === 'en' ? 'Budget' : locale === 'ar' ? 'الميزانية' : 'Budget'}</p>
        <h2 className="mt-2 font-display text-3xl font-semibold">
          {locale === 'en' ? <>What this <em className="font-editorial text-cobalt">budget</em> buys</> : locale === 'ar' ? <>ما تشتريه هذه <em className="font-editorial text-cobalt">الميزانية</em></> : <>Ce que ce <em className="font-editorial text-cobalt">budget</em> achète</>}
        </h2>
        <p className="mt-3 text-sm text-[#5C5852]">
          {locale === 'en' ? 'Indicative figures, not an official valuation.' : locale === 'ar' ? 'أرقام استرشادية وليست تقييماً رسمياً.' : 'Chiffres indicatifs, pas une valorisation officielle.'}
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-[22px] bg-[#FAF9F6] p-4">
            <p className="text-xs text-[#5C5852]">{code}/m²</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{formatNumber(Math.round(price), locale)} {code}</p>
            {currency !== code ? <p className="mt-1 text-sm text-[#5C5852]">{formatNumber(Math.round(medianPricePerSqm), locale)} {currency}/m²</p> : null}
          </div>
          <div className="rounded-[22px] bg-[#FAF9F6] p-4">
            <p className="text-xs text-[#5C5852]">{locale === 'en' ? 'Sample' : locale === 'ar' ? 'العينة' : 'Échantillon'}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{formatNumber(sampleCount, locale)}</p>
            <p className="mt-1 text-sm text-[#5C5852]">{source ?? (locale === 'en' ? 'Source not stated on this row' : locale === 'ar' ? 'المصدر غير مذكور في هذا السجل' : 'Source non précisée sur cette ligne')}</p>
            {observation ? <p className="mt-1 text-xs text-[#5C5852]">{observation}</p> : null}
            {bandNote ? <p className="mt-1 text-xs text-[#5C5852]">{bandNote}</p> : null}
          </div>
          <label className="rounded-[22px] bg-[#FAF9F6] p-4 text-sm">
            <span className="text-xs text-[#5C5852]">{locale === 'en' ? 'Budget' : locale === 'ar' ? 'الميزانية' : 'Budget'} ({code})</span>
            <LocaleNumberField
              value={budget}
              locale={locale}
              onChange={setBudget}
              className="mt-2 w-full rounded-full border border-[#E7E3DC] bg-white px-3 py-2"
            />
            <p className="mt-3 text-lg font-semibold tabular-nums">{formatNumber(Math.round(area), locale)} m²</p>
            <p className="mt-1 text-xs text-[#5C5852]">{locale === 'en' ? 'At the indicative median, before fees.' : locale === 'ar' ? 'عند الوسيط الاسترشادي، قبل الرسوم.' : 'À la médiane indicative, avant frais.'}</p>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <Link href={`/marche/comparer?a=${slug}`} className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 font-semibold text-white">{locale === 'en' ? 'Compare' : locale === 'ar' ? 'قارن' : 'Comparer'}</Link>
          <Link href={`/simulateur?tab=cout&zone=${slug}`} className="rounded-full border border-[#E7E3DC] px-4 py-2 font-semibold">{locale === 'en' ? 'True cost' : locale === 'ar' ? 'التكلفة الكاملة' : 'Coût réel'}</Link>
          <Link href="/match" className="rounded-full border border-[#E7E3DC] px-4 py-2 font-semibold">Match</Link>
        </div>
      </div>
    </section>
  );
}
