'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { convert, formatNumber } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import { publishedTransferRate, type EmirateId } from '@/lib/fees/acquisition';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';

type Locale = 'fr' | 'en' | 'ar';

const BAR = ['#1d6fd8', '#0f9d6e', '#c47b2b'];

function pct(value: number, locale: Locale) {
  return `${formatNumber(value, locale, 1)} %`;
}

function dubaiFixedFees(priceAed: number) {
  if (priceAed <= 0) return 0;
  const trustee = priceAed < 500_000 ? 2_100 : 4_200;
  return trustee + 250;
}

function ZonePicker({
  label,
  zones,
  value,
  locale,
  onChange
}: {
  label: string;
  zones: ZoneMedian[];
  value: string;
  locale: Locale;
  onChange: (slug: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const selected = zones.find((zone) => zone.slug === value);
  const hits = zones
    .filter((zone) => {
      const hay = `${zoneNameOf(zone, locale)} ${zone.cityLabel[locale]} ${zone.slug}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    })
    .slice(0, 8);

  return (
    <label className="relative block text-sm">
      <span className="text-[#5C5852]">{label}</span>
      <input
        value={open ? query : selected ? `${zoneNameOf(selected, locale)} · ${selected.cityLabel[locale]}` : query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          setQuery('');
          setOpen(true);
        }}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        placeholder={locale === 'en' ? 'Search a zone' : locale === 'ar' ? 'ابحث عن منطقة' : 'Chercher une zone'}
        className="mt-1 w-full rounded-full border border-[#E7E3DC] bg-white/90 px-4 py-2.5 backdrop-blur"
      />
      {open ? (
        <ul className="absolute z-20 mt-2 max-h-56 w-full overflow-auto rounded-[20px] border border-[#E7E3DC] bg-white p-2 shadow-lift">
          {hits.length === 0 ? (
            <li className="px-3 py-2 text-sm text-[#5C5852]">{locale === 'en' ? 'No zone matches.' : locale === 'ar' ? 'لا منطقة مطابقة.' : 'Aucune zone ne correspond.'}</li>
          ) : hits.map((zone) => (
            <li key={zone.slug}>
              <button
                type="button"
                className="w-full rounded-2xl px-3 py-2 text-start text-sm hover:bg-[#FAF9F6]"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(zone.slug);
                  setQuery('');
                  setOpen(false);
                }}
              >
                <span className="font-semibold">{zoneNameOf(zone, locale)}</span>
                <span className="text-[#5C5852]"> · {zone.cityLabel[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </label>
  );
}

export function CompareExperience({
  zones,
  initial
}: {
  zones: ZoneMedian[];
  initial: string[];
}) {
  const locale = useLocale() as Locale;
  const { code, rates } = useCurrency();
  const defaults = useMemo(() => {
    const jvc = zones.find((zone) => zone.slug === 'jvc')?.slug;
    const anfa = zones.find((zone) => zone.slug === 'anfa-prestige')?.slug ?? zones.find((zone) => zone.country === 'MA')?.slug;
    return [initial[0] || jvc || zones[0]?.slug || '', initial[1] || anfa || zones[1]?.slug || '', initial[2] || ''];
  }, [initial, zones]);
  const [slugs, setSlugs] = useState(defaults);
  const [budget, setBudget] = useState(3_000_000);
  const [copied, setCopied] = useState(false);

  const shown = slugs.map((slug) => zones.find((zone) => zone.slug === slug)).filter((zone): zone is ZoneMedian => Boolean(zone));

  function sync(next: string[], nextBudget = budget) {
    const params = new URLSearchParams();
    if (next[0]) params.set('a', next[0]);
    if (next[1]) params.set('b', next[1]);
    if (next[2]) params.set('c', next[2]);
    if (nextBudget > 0) params.set('budget', String(nextBudget));
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }

  function update(index: number, slug: string) {
    const next = [...slugs];
    next[index] = slug;
    setSlugs(next);
    sync(next);
  }

  const rows = shown.map((zone) => {
    const price = medianInCurrency(zone, code, rates);
    const area = areaForBudget(budget, code, zone, rates);
    const ticketNative = zone.medianPricePerSqm * 100;
    let feesNative: number | null = null;
    if (zone.country === 'MA') {
      const registry = Math.max(ticketNative * 0.015 + 100, 500);
      feesNative = ticketNative * 0.04 + registry;
    } else {
      const emirate = (zone.emirate ?? zone.city) as EmirateId;
      const transfer = publishedTransferRate(emirate);
      if (transfer != null) {
        const aed = zone.currency === 'AED' ? ticketNative : convert(ticketNative, zone.currency, 'AED', rates);
        feesNative = ticketNative * (transfer / 100) + (emirate === 'dubai' ? dubaiFixedFees(aed) : 0);
      }
    }
    const acquisition = feesNative == null ? null : convert(feesNative, zone.currency, code, rates);
    return { zone, price, area, acquisition };
  });

  const metrics: {
    key: string;
    label: string;
    better: 'low' | 'high' | 'none';
    value: (row: (typeof rows)[number]) => number | null;
    format: (value: number) => string;
  }[] = [
    { key: 'price', label: locale === 'en' ? 'Price / m²' : locale === 'ar' ? 'السعر / م²' : 'Prix / m²', better: 'low', value: (row) => row.price, format: (value) => `${formatNumber(Math.round(value), locale)} ${code}` },
    { key: 'yield', label: locale === 'en' ? 'Gross yield' : locale === 'ar' ? 'العائد الإجمالي' : 'Rendement brut', better: 'high', value: (row) => row.zone.grossYieldPct || null, format: (value) => pct(value, locale) },
    { key: 'yoy', label: locale === 'en' ? 'Year-on-year' : locale === 'ar' ? 'التغير السنوي' : 'Variation annuelle', better: 'none', value: (row) => row.zone.yoyDeltaPct, format: (value) => pct(value, locale) },
    { key: 'area', label: locale === 'en' ? 'm² for this budget' : locale === 'ar' ? 'م² بهذه الميزانية' : 'm² pour ce budget', better: 'high', value: (row) => row.area, format: (value) => `${formatNumber(Math.round(value), locale)} m²` },
    { key: 'cost', label: locale === 'en' ? 'Published fees on 100 m²' : locale === 'ar' ? 'الرسوم المنشورة على 100 م²' : 'Frais publiés sur 100 m²', better: 'low', value: (row) => row.acquisition, format: (value) => `${formatNumber(Math.round(value), locale)} ${code}` },
    { key: 'sample', label: locale === 'en' ? 'Sample size' : locale === 'ar' ? 'حجم العينة' : 'Taille d’échantillon', better: 'none', value: (row) => row.zone.sampleCount, format: (value) => formatNumber(value, locale) }
  ];

  function leader(metric: (typeof metrics)[number]): string | null {
    if (metric.better === 'none') return null;
    const scored = rows
      .map((row) => ({ slug: row.zone.slug, value: metric.value(row) }))
      .filter((row): row is { slug: string; value: number } => row.value != null);
    if (scored.length < 2) return null;
    scored.sort((a, b) => (metric.better === 'low' ? a.value - b.value : b.value - a.value));
    if (scored[0].value === scored[1].value) return null;
    return scored[0].slug;
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{locale === 'en' ? 'Market' : locale === 'ar' ? 'السوق' : 'Marché'}</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
        {locale === 'en' ? <>Compare <em className="font-editorial text-cobalt">zones</em></> : locale === 'ar' ? <>قارن <em className="font-editorial text-cobalt">المناطق</em></> : <>Comparer les <em className="font-editorial text-cobalt">zones</em></>}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5C5852]">
        {locale === 'en'
          ? `Every price is converted to ${code} before the bars are drawn. The published currency stays underneath.`
          : locale === 'ar'
            ? `يُحوَّل كل سعر إلى ${code} قبل رسم الأعمدة. تبقى العملة المنشورة ظاهرة تحت الرقم.`
            : `Chaque prix est converti en ${code} avant le tracé des barres. La devise publiée reste sous le chiffre.`}
      </p>

      <div className="mt-8 grid gap-3 rounded-[28px] border border-white/70 bg-white/70 p-4 shadow-card backdrop-blur md:grid-cols-4 md:p-6">
        {[0, 1, 2].map((index) => (
          <ZonePicker
            key={index}
            label={`${locale === 'ar' ? 'منطقة' : 'Zone'} ${index + 1}`}
            zones={zones}
            value={slugs[index] ?? ''}
            locale={locale}
            onChange={(slug) => update(index, slug)}
          />
        ))}
        <label className="text-sm">
          <span className="text-[#5C5852]">{locale === 'en' ? 'Budget' : locale === 'ar' ? 'الميزانية' : 'Budget'} ({code})</span>
          <input
            type="number"
            value={budget}
            onChange={(event) => {
              const next = Number(event.target.value) || 0;
              setBudget(next);
              sync(slugs, next);
            }}
            className="mt-1 w-full rounded-full border border-[#E7E3DC] bg-white px-4 py-2.5"
          />
        </label>
      </div>

      {rows.length < 2 ? (
        <p className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white p-6 text-sm text-[#5C5852]">
          {locale === 'en' ? 'Choose at least two published zones.' : locale === 'ar' ? 'اختر منطقتين منشورتين على الأقل.' : 'Choisissez au moins deux zones publiées.'}
        </p>
      ) : (
        <>
          <div className={`mt-8 grid gap-4 ${rows.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
            {rows.map((row, index) => (
              <article key={row.zone.slug} className="rounded-[28px] border border-[#E7E3DC] bg-white/80 p-5 shadow-card backdrop-blur md:p-6">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: BAR[index] }} />
                  <p className="text-xs text-[#5C5852]">{row.zone.country === 'MA' ? (locale === 'en' ? 'Morocco' : locale === 'ar' ? 'المغرب' : 'Maroc') : (locale === 'en' ? 'United Arab Emirates' : locale === 'ar' ? 'الإمارات' : 'Émirats')} · {row.zone.cityLabel[locale]}</p>
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold">{zoneNameOf(row.zone, locale)}</h2>
                <p className="mt-4 text-3xl font-semibold tabular-nums">
                  {formatNumber(Math.round(row.price), locale)} {code}
                  <span className="text-base font-medium text-[#5C5852]">/m²</span>
                </p>
                <p className="mt-1 text-sm text-[#5C5852]">
                  {formatNumber(Math.round(row.zone.medianPricePerSqm), locale)} {row.zone.currency}/m²
                </p>
                <p className="mt-3 text-sm">{pct(row.zone.grossYieldPct, locale)} · {locale === 'en' ? 'gross yield' : locale === 'ar' ? 'عائد إجمالي' : 'rendement brut'}</p>
                <p className="mt-2 text-xs leading-5 text-[#5C5852]">
                  {row.zone.emirateLabel?.[locale] ? `${row.zone.emirateLabel[locale]} · ` : ''}
                  {row.zone.lat.toFixed(3)}, {row.zone.lng.toFixed(3)}
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  <Link href={zonePathOf(row.zone)} className="underline">{locale === 'en' ? 'Zone report' : locale === 'ar' ? 'تقرير المنطقة' : 'Rapport de zone'}</Link>
                  <Link href={`/carte?hub=${row.zone.country}&zone=${row.zone.slug}`} className="underline">{locale === 'en' ? 'Map' : locale === 'ar' ? 'الخريطة' : 'Carte'}</Link>
                  <Link href={`/simulateur?tab=cout&zone=${row.zone.slug}`} className="underline">{locale === 'en' ? 'True cost' : locale === 'ar' ? 'التكلفة الكاملة' : 'Coût réel'}</Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 space-y-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card md:p-7">
            {metrics.map((metric) => {
              const values = rows.map((row) => Math.abs(metric.value(row) ?? 0));
              const max = Math.max(...values, 1);
              const lead = leader(metric);
              const leadZone = rows.find((row) => row.zone.slug === lead)?.zone;
              return (
                <div key={metric.key}>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h3 className="text-sm font-semibold">{metric.label}</h3>
                    {leadZone ? (
                      <p className="text-xs text-[#5C5852]">
                        {locale === 'en' ? 'Ahead' : locale === 'ar' ? 'في المقدمة' : 'En tête'} · {zoneNameOf(leadZone, locale)}
                      </p>
                    ) : metric.better === 'none' ? (
                      <p className="text-xs text-[#5C5852]">{locale === 'en' ? 'Shown, not scored' : locale === 'ar' ? 'معروض دون تقييم' : 'Affiché, sans note'}</p>
                    ) : null}
                  </div>
                  <div className="mt-3 space-y-2">
                    {rows.map((row, index) => {
                      const value = metric.value(row);
                      const width = value == null ? 0 : (Math.abs(value) / max) * 100;
                      return (
                        <div key={row.zone.slug} className="grid grid-cols-1 items-center gap-1 text-sm sm:grid-cols-[11rem_1fr_auto] sm:gap-3">
                          <span className="truncate">{zoneNameOf(row.zone, locale)}</span>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[#E7E3DC]">
                            <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${width}%`, background: BAR[index] }} />
                          </div>
                          <span className="tabular-nums">{value == null ? '—' : metric.format(value)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <p className="text-xs leading-5 text-[#5C5852]">
              {locale === 'en'
                ? 'Sample size describes how much was published. It is not a buyer advantage. Fee bars use published registration rates only; notary and agency stay editable in the cost tool.'
                : locale === 'ar'
                  ? 'حجم العينة يصف ما نُشر، وليس ميزة للمشتري. أعمدة الرسوم تعتمد النسب المنشورة فقط؛ يبقى الموثق والوكالة قابلين للتعديل في أداة التكلفة.'
                  : 'La taille d’échantillon décrit ce qui a été publié. Ce n’est pas un avantage acheteur. Les barres de frais utilisent seulement les taux publiés ; notaire et agence restent modifiables dans l’outil de coût.'}
            </p>
          </div>

          <button
            type="button"
            className="mt-6 rounded-full bg-[#111111] px-4 py-2.5 text-sm font-semibold text-white"
            onClick={async () => {
              await navigator.clipboard?.writeText(window.location.href);
              setCopied(true);
            }}
          >
            {copied
              ? (locale === 'en' ? 'Link copied' : locale === 'ar' ? 'تم نسخ الرابط' : 'Lien copié')
              : (locale === 'en' ? 'Copy share link' : locale === 'ar' ? 'نسخ رابط المشاركة' : 'Copier le lien')}
          </button>
        </>
      )}
    </div>
  );
}
