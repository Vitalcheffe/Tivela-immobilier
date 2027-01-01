'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { formatNumber, formatPercent } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/market/zone-label';
import { readPrefs, writePrefs } from '@/components/layout/prefs';
import { STORAGE_KEY, filtersToSearchParams, type SavedSearch } from '@/components/collection/catalog';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    eyebrow: 'Sélection acheteur',
    title: 'Zones gardées',
    lead: 'La shortlist reprend les zones gardées ici ou retenues par Match. Les prix viennent des médianes publiées. Au Maroc, ces médianes sont indicatives.',
    indicative: 'indicatif',
    empty: 'Aucune zone gardée pour l’instant.',
    save: 'Garder une zone',
    remove: 'Retirer',
    searches: 'Recherches enregistrées',
    noSearch: 'Aucune recherche enregistrée sur cet appareil.',
    match: 'Ouvrir Match',
    compare: 'Comparer',
    cost: 'Coût réel',
    report: 'Rapport',
    browse: 'Voir les zones',
    budget: 'Budget',
    yield: 'Rendement brut',
    area: 'm² avec ce budget'
  },
  en: {
    eyebrow: 'Buyer desk',
    title: 'Saved zones',
    lead: 'The shortlist uses zones saved here or kept by Match. Prices come from published medians. Moroccan medians are indicative.',
    indicative: 'indicative',
    empty: 'No saved zone yet.',
    save: 'Save a zone',
    remove: 'Remove',
    searches: 'Saved searches',
    noSearch: 'No search saved on this device.',
    match: 'Open Match',
    compare: 'Compare',
    cost: 'True cost',
    report: 'Report',
    browse: 'See zones',
    budget: 'Budget',
    yield: 'Gross yield',
    area: 'm² with this budget'
  },
  ar: {
    eyebrow: 'مكتب المشتري',
    title: 'المناطق المحفوظة',
    lead: 'تعتمد القائمة على المناطق المحفوظة هنا أو التي أبقاها Match. الأسعار من الوسطاء المنشورة. وسطاء المغرب استرشادية.',
    indicative: 'استرشادي',
    empty: 'لا منطقة محفوظة بعد.',
    save: 'حفظ منطقة',
    remove: 'إزالة',
    searches: 'عمليات البحث المحفوظة',
    noSearch: 'لا بحث محفوظ على هذا الجهاز.',
    match: 'فتح Match',
    compare: 'قارن',
    cost: 'التكلفة الكاملة',
    report: 'التقرير',
    browse: 'عرض المناطق',
    budget: 'الميزانية',
    yield: 'العائد الإجمالي',
    area: 'م² بهذه الميزانية'
  }
} as const;

function asLocale(locale: string): Locale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function BuyerZoneDesk({ locale, zones }: { locale: string; zones: ZoneMedian[] }) {
  const loc = asLocale(locale);
  const copy = COPY[loc];
  const { code, rates } = useCurrency();
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [budget, setBudget] = useState(3_000_000);
  const [pick, setPick] = useState(zones[0]?.slug ?? '');
  const [searches, setSearches] = useState<SavedSearch[]>([]);

  useEffect(() => {
    const prefs = readPrefs();
    setShortlist(prefs.shortlist);
    if (prefs.budget && prefs.budget > 0) setBudget(prefs.budget);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as SavedSearch[]) : [];
      if (Array.isArray(parsed)) setSearches(parsed);
    } catch {
      setSearches([]);
    }
  }, []);

  const saved = useMemo(
    () => shortlist.map((slug) => zones.find((zone) => zone.slug === slug)).filter((zone): zone is ZoneMedian => Boolean(zone)),
    [shortlist, zones]
  );

  function persist(next: string[]) {
    setShortlist(next);
    writePrefs({ shortlist: next, budget, currency: code });
  }

  return (
    <section className="mb-8 rounded-[32px] border border-[#E7E3DC] bg-white p-5 shadow-[0_18px_50px_-28px_rgba(17,17,17,0.18)] md:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">
        {copy.title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#736E66]">{copy.lead}</p>

      <div className="mt-5 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="text-[#736E66]">{copy.save}</span>
          <select value={pick} onChange={(event) => setPick(event.target.value)} className="mt-1 block min-w-[220px] rounded-full border border-[#E7E3DC] bg-white px-3 py-2">
            {zones.map((zone) => (
              <option key={zone.slug} value={zone.slug}>{zoneNameOf(zone, loc)} · {zone.cityLabel[loc]}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white"
          onClick={() => {
            if (!pick || shortlist.includes(pick)) return;
            persist([...shortlist, pick]);
          }}
        >
          {copy.save}
        </button>
        <p className="text-sm text-[#736E66]">{copy.budget} · {formatNumber(budget, loc)} {code}</p>
      </div>

      {saved.length === 0 ? (
        <div className="mt-5 rounded-[24px] bg-[#FAF9F6] p-5">
          <p className="text-sm text-[#736E66]">{copy.empty}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/match" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">{copy.match}</Link>
            <Link href="/marche" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">{copy.browse}</Link>
            <Link href="/marche/comparer" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">{copy.compare}</Link>
            <Link href="/simulateur?tab=cout" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">{copy.cost}</Link>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {saved.map((zone) => {
            const price = medianInCurrency(zone, code, rates);
            const area = areaForBudget(budget, code, zone, rates);
            return (
              <article key={zone.slug} className="rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-4">
                <p className="text-xs text-[#736E66]">{zone.cityLabel[loc]}</p>
                <h3 className="mt-1 text-lg font-semibold">{zoneNameOf(zone, loc)}</h3>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div><dt className="text-[#736E66]">{code}/m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(Math.round(price), loc)}</dd></div>
                  <div><dt className="text-[#736E66]">{copy.yield}</dt><dd className="mt-1 font-semibold tabular-nums">{zone.grossYieldPct > 0 ? formatPercent(zone.grossYieldPct, loc) : '—'}</dd></div>
                  <div><dt className="text-[#736E66]">{copy.area}</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(Math.round(area), loc)}</dd></div>
                </dl>
                {zone.currency !== code ? <p className="mt-2 text-xs text-[#736E66]">{formatNumber(Math.round(zone.medianPricePerSqm), loc)} {zone.currency}/m²</p> : null}
                {zone.country === 'MA' ? <p className="mt-2 text-xs text-[#736E66]">{copy.indicative}</p> : null}
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                  <Link href={zonePathOf(zone)} className="underline">{copy.report}</Link>
                  <Link href={saved.length > 1 ? `/marche/comparer?a=${saved[0].slug}&b=${saved[1].slug}` : `/marche/comparer?a=${zone.slug}`} className="underline">{copy.compare}</Link>
                  <Link href={`/simulateur?tab=cout&zone=${zone.slug}`} className="underline">{copy.cost}</Link>
                  <button type="button" className="underline" onClick={() => persist(shortlist.filter((slug) => slug !== zone.slug))}>{copy.remove}</button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-6">
        <h3 className="text-lg font-semibold">{copy.searches}</h3>
        {searches.length === 0 ? (
          <p className="mt-2 text-sm text-[#736E66]">{copy.noSearch}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {searches.map((search) => (
              <li key={search.id}>
                <Link href={`/collection?${filtersToSearchParams(search.filters).toString()}`} className="text-sm font-semibold underline">
                  {search.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
