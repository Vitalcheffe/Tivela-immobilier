'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { useMarket } from '@/components/providers/MarketProvider';
import { convert, formatNumber } from '@/lib/currency';

export function BudgetBuy({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { market } = useMarket();
  const { code, rates, live } = useCurrency();
  const [budget, setBudget] = useState(2500000);

  const picks = useMemo(() => {
    const ma = zones.filter((z) => z.country === 'MA').slice(0, 3);
    const ae = zones.filter((z) => z.country === 'AE').slice(0, 3);
    if (market === 'MA') return ma;
    if (market === 'AE') return ae;
    return [...ma.slice(0, 2), ...ae.slice(0, 2)];
  }, [zones, market]);

  const copy = {
    fr: {
      title: 'Que peut acheter',
      accent: 'ce budget',
      lead: 'Surface approximative = budget ÷ médiane de zone, avant frais. Lecture indicative.',
      budget: 'Budget',
      area: 'Surface indicative',
      fees: 'avant frais'
    },
    en: {
      title: 'What can',
      accent: 'this budget',
      lead: 'Approximate area = budget ÷ zone median, before fees. Indicative reading.',
      budget: 'Budget',
      area: 'Indicative area',
      fees: 'before fees'
    },
    ar: {
      title: 'ماذا يشتري',
      accent: 'هذه الميزانية',
      lead: 'المساحة التقريبية = الميزانية ÷ وسيط المنطقة، قبل الرسوم. قراءة إرشادية.',
      budget: 'الميزانية',
      area: 'مساحة إرشادية',
      fees: 'قبل الرسوم'
    }
  }[locale];

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-16">
      <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
        {copy.title} <em className="font-editorial">{copy.accent}</em> ?
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{copy.lead}</p>
      {!live ? (
        <p className="mt-2 text-xs text-muted">
          {locale === 'en' ? 'Fallback exchange rates, late 2025, labelled indicative.' : locale === 'ar' ? 'أسعار صرف احتياطية أواخر 2025، إرشادية.' : 'Taux de change de secours, fin 2025, indicatifs.'}
        </p>
      ) : null}
      <label className="mt-6 block max-w-md">
        <span className="field-label">{copy.budget} · {code}</span>
        <input
          type="range"
          min={500000}
          max={15000000}
          step={100000}
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="w-full accent-cobalt"
        />
        <span className="mt-2 block text-2xl font-semibold tabular-nums">{formatNumber(budget, locale)} {code}</span>
      </label>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {picks.map((zone) => {
          const localBudget = convert(budget, code, zone.currency, rates);
          const area = zone.medianPricePerSqm > 0 ? Math.round(localBudget / zone.medianPricePerSqm) : 0;
          return (
            <Link key={zone.slug} href={zonePathOf(zone)} className="rounded-[28px] bg-white p-5 shadow-card transition hover:-translate-y-0.5">
              <p className="text-xs text-muted">{zone.cityLabel[locale]} · {zone.country}</p>
              <h3 className="mt-1 text-lg font-semibold">{zoneNameOf(zone, locale)}</h3>
              <p className="mt-3 text-3xl font-semibold tabular-nums">{area} m²</p>
              <p className="mt-1 text-xs text-muted">
                {copy.area} · {copy.fees} · {locale === 'en' ? 'sample' : locale === 'ar' ? 'العينة' : 'échantillon'} {formatNumber(zone.sampleCount, locale)}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
