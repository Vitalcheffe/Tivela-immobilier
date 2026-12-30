'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { convert, formatNumber, formatPercent } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { EMIRATES, type EmirateId } from '@/lib/fees/acquisition';
import { LocaleNumberField } from '@/components/ui/LocaleNumberField';
import { AtlasFallback, AtlasMap } from './AtlasMapLoader';
import { hasWebGL, type MarketId } from './atlas-geo';

type Locale = 'fr' | 'en' | 'ar';
type Layer = 'price' | 'yield';

export function CarteExperience({
  locale,
  zones,
  initialHub,
  initialZone,
  initialBudget,
  initialCurrency
}: {
  locale: Locale;
  zones: ZoneMedian[];
  initialHub?: string;
  initialZone?: string;
  initialBudget?: string;
  initialCurrency?: string;
}) {
  const { code, rates } = useCurrency();
  const startZone = zones.find((zone) => zone.slug === initialZone);
  const [market, setMarket] = useState<MarketId>(initialHub === 'AE' || initialHub === 'ae' || startZone?.country === 'AE' ? 'AE' : 'MA');
  const [selectedId, setSelectedId] = useState(startZone?.slug ?? '');
  const [emirate, setEmirate] = useState<EmirateId | 'all'>('all');
  const [layer, setLayer] = useState<Layer>('price');
  const [satellite, setSatellite] = useState(false);
  const [pitch3d, setPitch3d] = useState(true);
  const [budget, setBudget] = useState(() => {
    const raw = Number(initialBudget || 0);
    if (raw > 0 && initialCurrency && initialCurrency !== code) {
      return Math.round(convert(raw, initialCurrency as 'MAD' | 'AED' | 'EUR' | 'USD', code, rates));
    }
    return raw > 0 ? raw : code === 'AED' ? 1_200_000 : 3_000_000;
  });
  const [query, setQuery] = useState('');
  const [webgl, setWebgl] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(true);

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return zones.filter((zone) => {
      if (zone.country !== market) return false;
      if (market === 'AE' && emirate !== 'all' && (zone.emirate ?? zone.city) !== emirate) return false;
      if (!needle) return true;
      return `${zoneNameOf(zone, locale)} ${zone.cityLabel[locale]} ${zone.slug}`.toLowerCase().includes(needle);
    });
  }, [zones, market, emirate, query, locale]);

  const selected = zones.find((zone) => zone.slug === selectedId) ?? visible[0] ?? null;

  const values = useMemo(() => {
    const next: Record<string, number> = {};
    for (const zone of visible) {
      next[zone.slug] = layer === 'yield' ? zone.grossYieldPct : medianInCurrency(zone, code, rates);
    }
    return next;
  }, [visible, layer, code, rates]);

  const dimIds = useMemo(() => {
    if (budget <= 0) return [];
    return visible
      .filter((zone) => areaForBudget(budget, code, zone, rates) < 45)
      .map((zone) => zone.slug);
  }, [visible, budget, code, rates]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('hub', market);
    if (selected?.slug) params.set('zone', selected.slug);
    params.set('budget', String(budget));
    params.set('currency', code);
    params.set('layer', layer);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [market, selected?.slug, budget, code, layer]);

  function chooseMarket(next: MarketId) {
    setMarket(next);
    setEmirate('all');
    const first = zones.find((zone) => zone.country === next);
    setSelectedId(first?.slug ?? '');
  }

  function chooseZone(slug: string) {
    const zone = zones.find((item) => item.slug === slug);
    if (!zone) return;
    setSelectedId(slug);
    setMarket(zone.country);
    if (zone.emirate) setEmirate(zone.emirate);
    setSheetOpen(true);
  }

  const emirateHasData = emirate === 'all' || zones.some((zone) => zone.country === 'AE' && (zone.emirate ?? zone.city) === emirate);
  const selectedPrice = selected ? medianInCurrency(selected, code, rates) : 0;
  const selectedArea = selected ? areaForBudget(budget, code, selected, rates) : 0;

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <header className="mx-auto max-w-[1280px] px-4 pb-4 pt-6 md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{locale === 'en' ? 'Map' : locale === 'ar' ? 'الخريطة' : 'Carte'}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {locale === 'en' ? <>Morocco and the <em className="font-editorial text-cobalt">Emirates</em></> : locale === 'ar' ? <>المغرب <em className="font-editorial text-cobalt">والإمارات</em></> : <>Le Maroc et les <em className="font-editorial text-cobalt">Émirats</em></>}
        </h1>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => chooseMarket('MA')} className={`rounded-full px-4 py-2 text-sm font-semibold ${market === 'MA' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}>{locale === 'en' ? 'Morocco' : locale === 'ar' ? 'المغرب' : 'Maroc'}</button>
          <button type="button" onClick={() => chooseMarket('AE')} className={`rounded-full px-4 py-2 text-sm font-semibold ${market === 'AE' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}>{locale === 'en' ? 'United Arab Emirates' : locale === 'ar' ? 'الإمارات' : 'Émirats'}</button>
          <button type="button" onClick={() => setLayer('price')} className={`rounded-full px-4 py-2 text-sm font-semibold ${layer === 'price' ? 'bg-[#1d6fd8] text-white' : 'border border-[#E7E3DC] bg-white'}`}>{locale === 'en' ? 'Price' : locale === 'ar' ? 'السعر' : 'Prix'}</button>
          <button type="button" onClick={() => setLayer('yield')} className={`rounded-full px-4 py-2 text-sm font-semibold ${layer === 'yield' ? 'bg-[#0f9d6e] text-white' : 'border border-[#E7E3DC] bg-white'}`}>{locale === 'en' ? 'Yield' : locale === 'ar' ? 'العائد' : 'Rendement'}</button>
          <button type="button" onClick={() => setPitch3d((value) => !value)} className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">{pitch3d ? '3D' : '2D'}</button>
          <button type="button" onClick={() => setSatellite((value) => !value)} className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">{satellite ? (locale === 'en' ? 'Plan' : locale === 'ar' ? 'مخطط' : 'Plan') : 'Satellite'}</button>
        </div>
        {market === 'AE' ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setEmirate('all')} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${emirate === 'all' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}>{locale === 'en' ? 'All emirates' : locale === 'ar' ? 'كل الإمارات' : 'Tous les émirats'}</button>
            {EMIRATES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setEmirate(item.id);
                  const first = zones.find((zone) => zone.country === 'AE' && (zone.emirate ?? zone.city) === item.id);
                  if (first) setSelectedId(first.slug);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${emirate === item.id ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}
              >
                {item[locale]}
              </button>
            ))}
          </div>
        ) : null}
      </header>

      <div className="mx-auto grid max-w-[1280px] gap-4 px-4 pb-24 md:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative h-[58vh] min-h-[420px] overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white lg:h-[72vh]">
          {webgl ? (
            <AtlasMap
              market={market}
              zones={visible}
              metric={layer}
              values={values}
              selectedId={selected?.slug ?? ''}
              dimIds={dimIds}
              satellite={satellite}
              pitch3d={pitch3d}
              onSelect={chooseZone}
              onFail={() => setWebgl(false)}
            />
          ) : (
            <AtlasFallback market={market} zones={visible} locale={locale} selectedId={selected?.slug ?? ''} onSelect={chooseZone} />
          )}
        </div>

        <aside className={`${sheetOpen ? 'block' : 'hidden'} rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card lg:block max-lg:fixed max-lg:inset-x-3 max-lg:bottom-3 max-lg:z-30 max-lg:max-h-[46vh] max-lg:overflow-auto`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{locale === 'en' ? 'Zone' : locale === 'ar' ? 'المنطقة' : 'Zone'}</p>
            <button type="button" className="text-xs font-semibold lg:hidden" onClick={() => setSheetOpen(false)}>{locale === 'en' ? 'Close' : locale === 'ar' ? 'إغلاق' : 'Fermer'}</button>
          </div>
          <label className="mt-3 block text-sm">
            <span className="text-[#5C5852]">{locale === 'en' ? 'Search' : locale === 'ar' ? 'بحث' : 'Recherche'}</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 w-full rounded-full border border-[#E7E3DC] px-3 py-2" />
          </label>
          <label className="mt-3 block text-sm">
            <span className="text-[#5C5852]">{locale === 'en' ? 'Budget' : locale === 'ar' ? 'الميزانية' : 'Budget'} ({code})</span>
            <LocaleNumberField value={budget} locale={locale} onChange={setBudget} className="mt-1 w-full rounded-full border border-[#E7E3DC] px-3 py-2" />
          </label>

          {market === 'AE' && !emirateHasData ? (
            <div className="mt-4 rounded-[20px] bg-[#FAF9F6] p-4 text-sm">
              <p>{locale === 'en' ? 'No published zone for this emirate yet.' : locale === 'ar' ? 'لا منطقة منشورة لهذه الإمارة بعد.' : 'Aucune zone publiée pour cet émirat pour l’instant.'}</p>
              <Link href="/contact" className="mt-3 inline-flex rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">{locale === 'en' ? 'Request coverage' : locale === 'ar' ? 'طلب التغطية' : 'Demander la couverture'}</Link>
            </div>
          ) : null}

          {selected ? (
            <div className="mt-4">
              <p className="text-xs text-[#5C5852]">{selected.cityLabel[locale]}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">{zoneNameOf(selected, locale)}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-[16px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">{code}/m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(Math.round(selectedPrice), locale)}</dd></div>
                <div className="rounded-[16px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">{locale === 'en' ? 'Yield' : locale === 'ar' ? 'العائد' : 'Rendement'}</dt><dd className="mt-1 font-semibold tabular-nums">{selected.grossYieldPct > 0 ? formatPercent(selected.grossYieldPct, locale) : '—'}</dd></div>
                <div className="rounded-[16px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">{locale === 'en' ? 'Year-on-year' : locale === 'ar' ? 'سنوي' : 'Annuel'}</dt><dd className="mt-1 font-semibold tabular-nums">{formatPercent(selected.yoyDeltaPct, locale)}</dd></div>
                <div className="rounded-[16px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(Math.round(selectedArea), locale)}</dd></div>
              </dl>
              {selected.currency !== code ? <p className="mt-2 text-xs text-[#5C5852]">{formatNumber(Math.round(selected.medianPricePerSqm), locale)} {selected.currency}/m²</p> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={zonePathOf(selected)} className="rounded-full bg-[#111111] px-3 py-2 text-sm font-semibold text-white">{locale === 'en' ? 'Report' : locale === 'ar' ? 'التقرير' : 'Rapport'}</Link>
                <Link href={`/marche/comparer?a=${selected.slug}`} className="rounded-full border border-[#E7E3DC] px-3 py-2 text-sm font-semibold">{locale === 'en' ? 'Compare' : locale === 'ar' ? 'قارن' : 'Comparer'}</Link>
                <Link href={`/simulateur?tab=cout&zone=${selected.slug}`} className="rounded-full border border-[#E7E3DC] px-3 py-2 text-sm font-semibold">{locale === 'en' ? 'True cost' : locale === 'ar' ? 'التكلفة الكاملة' : 'Coût réel'}</Link>
              </div>
            </div>
          ) : null}

          <ul className="mt-4 max-h-48 space-y-1 overflow-auto">
            {visible.map((zone) => (
              <li key={zone.slug}>
                <button type="button" onClick={() => chooseZone(zone.slug)} className={`w-full rounded-2xl px-3 py-2 text-start text-sm ${selected?.slug === zone.slug ? 'bg-[#FAF9F6] font-semibold' : ''}`}>
                  {zoneNameOf(zone, locale)}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <button type="button" className="fixed bottom-4 start-4 z-20 rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white lg:hidden" onClick={() => setSheetOpen(true)}>
        {locale === 'en' ? 'Zone panel' : locale === 'ar' ? 'لوحة المنطقة' : 'Panneau zone'}
      </button>
    </div>
  );
}
