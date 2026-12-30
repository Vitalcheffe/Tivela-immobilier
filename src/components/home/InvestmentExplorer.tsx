'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { convert, formatNumber } from '@/lib/currency';
import { useCurrency } from '@/components/providers/CurrencyProvider';

function areaFor(budget: number, budgetCurrency: 'MAD' | 'AED' | 'EUR' | 'USD', zone: ZoneMedian, rates: ReturnType<typeof useCurrency>['rates']) {
  const local = convert(budget, budgetCurrency, zone.currency, rates);
  if (zone.medianPricePerSqm <= 0) return 0;
  return Math.round(local / zone.medianPricePerSqm);
}

export function InvestmentExplorer({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { code, rates, live } = useCurrency();
  const maZones = useMemo(() => zones.filter((z) => z.country === 'MA'), [zones]);
  const aeZones = useMemo(() => zones.filter((z) => z.country === 'AE'), [zones]);
  const [budget, setBudget] = useState(3000000);
  const [maSlug, setMaSlug] = useState(maZones[0]?.slug ?? '');
  const [aeSlug, setAeSlug] = useState(aeZones[0]?.slug ?? '');
  const ma = maZones.find((z) => z.slug === maSlug) ?? maZones[0];
  const ae = aeZones.find((z) => z.slug === aeSlug) ?? aeZones[0];

  const copy = {
    fr: {
      eyebrow: 'Explorateur d’investissement',
      title: 'Le même budget,',
      accent: 'deux lectures.',
      lead: 'Surface indicative = budget converti ÷ médiane de zone, avant frais. Les devises d’origine restent visibles.',
      budget: 'Budget',
      area: 'Surface indicative',
      yield: 'Rendement brut',
      sample: 'Échantillon',
      range: 'Fourchette P25–P75',
      open: 'Ouvrir la zone',
      fees: 'avant frais'
    },
    en: {
      eyebrow: 'Investment explorer',
      title: 'The same budget,',
      accent: 'two readings.',
      lead: 'Indicative area = converted budget ÷ zone median, before fees. Original currencies stay visible.',
      budget: 'Budget',
      area: 'Indicative area',
      yield: 'Gross yield',
      sample: 'Sample',
      range: 'P25–P75 range',
      open: 'Open the zone',
      fees: 'before fees'
    },
    ar: {
      eyebrow: 'مستكشف الاستثمار',
      title: 'الميزانية نفسها،',
      accent: 'قراءتان.',
      lead: 'المساحة الإرشادية = الميزانية المحوّلة ÷ وسيط المنطقة، قبل الرسوم. تبقى العملات الأصلية ظاهرة.',
      budget: 'الميزانية',
      area: 'مساحة إرشادية',
      yield: 'العائد الإجمالي',
      sample: 'العينة',
      range: 'نطاق الربيع',
      open: 'افتح المنطقة',
      fees: 'قبل الرسوم'
    }
  }[locale];

  function Panel({ zone, options, value, onChange }: { zone?: ZoneMedian; options: ZoneMedian[]; value: string; onChange: (slug: string) => void }) {
    if (!zone) return null;
    const area = areaFor(budget, code, zone, rates);
    return (
      <article className="rounded-[32px] bg-white p-6 shadow-lift">
        <label className="field-label">{zone.country === 'MA' ? (locale === 'en' ? 'Morocco zone' : 'Zone Maroc') : locale === 'en' ? 'UAE zone' : 'Zone Émirats'}</label>
        <select value={value} onChange={(e) => onChange(e.target.value)} className="input">
          {options.map((item) => (
            <option key={item.slug} value={item.slug}>
              {zoneNameOf(item, locale)} · {item.cityLabel[locale]}
            </option>
          ))}
        </select>
        <p className="mt-5 text-5xl font-semibold tabular-nums">{formatNumber(area, locale)} <span className="text-lg font-medium text-muted">m²</span></p>
        <p className="mt-1 text-xs text-muted">{copy.area} · {copy.fees}</p>
        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-[18px] bg-canvas p-3">
            <dt className="text-xs text-muted">{copy.yield}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{zone.grossYieldPct.toFixed(1)}%</dd>
          </div>
          <div className="rounded-[18px] bg-canvas p-3">
            <dt className="text-xs text-muted">{copy.sample}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{formatNumber(zone.sampleCount, locale)}</dd>
          </div>
          <div className="col-span-2 rounded-[18px] bg-canvas p-3">
            <dt className="text-xs text-muted">{copy.range}</dt>
            <dd className="mt-1 font-semibold tabular-nums" dir="ltr">
              {formatNumber(zone.p25PricePerSqm, locale)}–{formatNumber(zone.p75PricePerSqm, locale)} {zone.currency}/m²
            </dd>
          </div>
        </dl>
        <Link href={zonePathOf(zone)} className="mt-5 inline-flex text-sm font-semibold text-cobalt">{copy.open} ↗</Link>
      </article>
    );
  }

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-20">
      <span className="pill-lilac">{copy.eyebrow}</span>
      <h2 className="mt-4 font-display text-4xl font-medium tracking-tight md:text-5xl">
        {copy.title} <em className="font-editorial">{copy.accent}</em>
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{copy.lead}</p>
      {!live ? (
        <p className="mt-2 text-xs text-muted">
          {locale === 'en' ? 'Fallback exchange rates, late 2025, labelled indicative.' : locale === 'ar' ? 'أسعار صرف احتياطية، إرشادية.' : 'Taux de change de secours, fin 2025, indicatifs.'}
        </p>
      ) : null}

      <label className="mt-6 block max-w-xl">
        <span className="field-label">{copy.budget} · {code}</span>
        <input type="range" min={500000} max={20000000} step={100000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-cobalt" />
        <span className="mt-2 block text-3xl font-semibold tabular-nums">{formatNumber(budget, locale)} {code}</span>
      </label>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel zone={ma} options={maZones} value={ma?.slug ?? ''} onChange={setMaSlug} />
        <Panel zone={ae} options={aeZones} value={ae?.slug ?? ''} onChange={setAeSlug} />
      </div>
    </section>
  );
}
