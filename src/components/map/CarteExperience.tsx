'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { convert } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { parseSearchQuery } from '@/lib/search/parse-query';
import { AtlasFallback, AtlasMap } from './AtlasMapLoader';
import { ATLAS_COPY } from './atlas-copy';
import { formatMapNumber, formatMapPercent, formatSignedPercent } from './atlas-format';
import {
  CITY_CAMERAS,
  defaultPlace,
  hasWebGL,
  parseHub,
  UAE_EMIRATES,
  type HubId,
  type Locale,
  type MarketId
} from './atlas-geo';
import type { HeatMetric } from './AtlasMap';
import './atlas.css';

type SortKey = 'price' | 'yield' | 'area';

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function defaultBudget(code: string): number {
  if (code === 'AED') return 1_200_000;
  if (code === 'EUR' || code === 'USD') return 280_000;
  return 3_000_000;
}

export function CarteExperience({
  locale,
  zones,
  initialHub,
  initialZone,
  initialRegion,
  initialA,
  initialB,
  initialBudget,
  initialCurrency
}: {
  locale: Locale;
  zones: ZoneMedian[];
  initialHub?: string;
  initialZone?: string;
  initialRegion?: string;
  initialA?: string;
  initialB?: string;
  initialBudget?: string;
  initialCurrency?: string;
}) {
  const copy = ATLAS_COPY[locale];
  const { code, rates } = useCurrency();
  const startZone = zones.find((zone) => zone.slug === (initialZone || initialA));
  const [hub, setHub] = useState<HubId>(() => {
    if (initialHub) return parseHub(initialHub);
    if (startZone?.country === 'AE') return 'AE';
    return 'MA';
  });
  const market: MarketId = hub === 'AE' ? 'AE' : 'MA';
  const [place, setPlace] = useState(() => initialRegion || (startZone ? (startZone.country === 'AE' ? startZone.emirate ?? startZone.city : startZone.city) : defaultPlace(hub === 'AE' ? 'AE' : 'MA')));
  const [selectedId, setSelectedId] = useState(startZone?.slug ?? '');
  const [zoneA, setZoneA] = useState(initialA || startZone?.slug || '');
  const [zoneB, setZoneB] = useState(initialB || '');
  const [layer, setLayer] = useState<HeatMetric>('price');
  const [sort, setSort] = useState<SortKey>('price');
  const [satellite, setSatellite] = useState(false);
  const [pitch3d, setPitch3d] = useState(true);
  const [query, setQuery] = useState('');
  const [budget, setBudget] = useState(() => {
    const raw = Number(initialBudget || 0);
    if (raw > 0 && initialCurrency && initialCurrency !== code) {
      return Math.round(convert(raw, initialCurrency as 'MAD' | 'AED' | 'EUR' | 'USD', code, rates));
    }
    return raw > 0 ? raw : defaultBudget(code);
  });
  const [webgl, setWebgl] = useState(true);
  const [cameraNonce, setCameraNonce] = useState(0);
  const [flyTo, setFlyTo] = useState<{ lng: number; lat: number; zoom?: number } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; open: boolean } | null>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
    const sync = () => setCompact(window.innerWidth < 768);
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  const parsed = useMemo(() => {
    return parseSearchQuery(
      query,
      zones.map((zone) => ({
        slug: zone.slug,
        city: zone.city,
        country: zone.country,
        names: [zone.name.fr, zone.name.en, zone.name.ar, zone.cityLabel.fr, zone.cityLabel.en, zone.cityLabel.ar, zone.slug]
      }))
    );
  }, [query, zones]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const scoped = zones.filter((zone) => {
      if (hub !== 'compare' && zone.country !== market) return false;
      if (place !== 'all' && hub !== 'compare') {
        if (market === 'AE') {
          if ((zone.emirate ?? zone.city) !== place) return false;
        } else if (zone.city !== place) return false;
      }
      if (parsed.hub && zone.country !== parsed.hub) return false;
      if (parsed.city && zone.city !== parsed.city && zone.emirate !== parsed.city) return false;
      if (parsed.minYield && zone.grossYieldPct < parsed.minYield) return false;
      if (parsed.type === 'villa' && zone.assetClass !== 'villa' && zone.assetClass !== 'mixed') return false;
      if (parsed.type === 'apartment' && zone.assetClass !== 'apartment' && zone.assetClass !== 'mixed') return false;
      if (parsed.type === 'terrain' && zone.assetClass !== 'land') return false;
      if (!needle) return true;
      if (parsed.city || parsed.zoneSlug || parsed.budget || parsed.minYield) return true;
      return `${zoneNameOf(zone, locale)} ${zone.cityLabel[locale]} ${zone.slug}`.toLowerCase().includes(needle);
    });
    return [...scoped].sort((a, b) => {
      if (sort === 'yield') return b.grossYieldPct - a.grossYieldPct;
      if (sort === 'area') return areaForBudget(budget, code, b, rates) - areaForBudget(budget, code, a, rates);
      return medianInCurrency(b, code, rates) - medianInCurrency(a, code, rates);
    });
  }, [zones, hub, market, place, parsed, query, locale, sort, budget, code, rates]);

  const selected = zones.find((zone) => zone.slug === selectedId) ?? visible[0] ?? null;

  const values = useMemo(() => {
    const next: Record<string, number> = {};
    for (const zone of visible) {
      next[zone.slug] =
        layer === 'yield' ? zone.grossYieldPct : layer === 'area' ? areaForBudget(budget, code, zone, rates) : medianInCurrency(zone, code, rates);
    }
    return next;
  }, [visible, layer, budget, code, rates]);

  const labels = useMemo(() => {
    const next: Record<string, string> = {};
    for (const zone of visible) {
      if (layer === 'yield') next[zone.slug] = zone.grossYieldPct > 0 ? formatMapPercent(zone.grossYieldPct, locale) : '—';
      else if (layer === 'area') next[zone.slug] = `${formatMapNumber(Math.round(areaForBudget(budget, code, zone, rates)), locale)} m²`;
      else next[zone.slug] = formatMapNumber(Math.round(medianInCurrency(zone, code, rates)), locale);
    }
    return next;
  }, [visible, layer, budget, code, rates, locale]);

  const names = useMemo(() => {
    const next: Record<string, string> = {};
    for (const zone of visible) next[zone.slug] = zoneNameOf(zone, locale);
    return next;
  }, [visible, locale]);

  const dimIds = useMemo(() => {
    if (budget <= 0) return [];
    return visible.filter((zone) => areaForBudget(budget, code, zone, rates) < 45).map((zone) => zone.slug);
  }, [visible, budget, code, rates]);

  const moroccoZones = visible.filter((zone) => zone.country === 'MA');
  const uaeZones = visible.filter((zone) => zone.country === 'AE');
  const emptyEmirate = hub === 'AE' && place !== 'all' && !zones.some((zone) => zone.country === 'AE' && (zone.emirate ?? zone.city) === place);

  const cityMedian = useMemo(() => {
    if (!selected) return 0;
    return median(zones.filter((zone) => zone.city === selected.city).map((zone) => medianInCurrency(zone, code, rates)));
  }, [selected, zones, code, rates]);

  const padding = compact
    ? { top: 128, bottom: sheetOpen ? 280 : 176, left: 18, right: 18 }
    : place === 'all'
      ? { top: 250, bottom: 210, left: 40, right: 40 }
      : { top: 196, bottom: 176, left: 300, right: 300 };

  const flyZone = useCallback((zone: ZoneMedian) => {
    setFlyTo({ lng: zone.lng, lat: zone.lat });
    setCameraNonce((n) => n + 1);
  }, []);

  const chooseZone = useCallback(
    (slug: string) => {
      const zone = zones.find((item) => item.slug === slug);
      if (!zone) return;
      setSelectedId(slug);
      setZoneA(slug);
      if (hub !== 'compare') setHub(zone.country);
      setPlace(zone.country === 'AE' ? zone.emirate ?? zone.city : zone.city);
      flyZone(zone);
      setSheetOpen(true);
      window.requestAnimationFrame(() => {
        document.getElementById(`atlas-card-${slug}`)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    },
    [zones, hub, flyZone]
  );

  const switchHub = (next: HubId) => {
    setHub(next);
    setFlyTo(null);
    setCameraNonce((n) => n + 1);
    if (next === 'compare') {
      setPlace('all');
      return;
    }
    const nextPlace = defaultPlace(next);
    setPlace(nextPlace);
    const first = zones.find((zone) => zone.country === next && (next === 'AE' ? (zone.emirate ?? zone.city) === nextPlace : zone.city === nextPlace));
    setSelectedId(first?.slug ?? '');
  };

  const switchPlace = (next: string) => {
    setPlace(next);
    setFlyTo(null);
    setCameraNonce((n) => n + 1);
    if (next === 'all') return;
    const first = zones.find((zone) => (market === 'AE' ? (zone.emirate ?? zone.city) === next : zone.city === next));
    if (first) setSelectedId(first.slug);
  };

  useEffect(() => {
    if (!parsed.budget) return;
    const from = parsed.currency ?? code;
    setBudget(Math.round(convert(parsed.budget, from, code, rates)));
  }, [parsed.budget, parsed.currency, code, rates]);

  useEffect(() => {
    if (parsed.zoneSlug) chooseZone(parsed.zoneSlug);
    else if (parsed.city) {
      if (parsed.hub) setHub(parsed.hub);
      setPlace(parsed.city);
      setFlyTo(null);
      setCameraNonce((n) => n + 1);
    }
    // Only react to a completed parse of the current query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsed.zoneSlug, parsed.city, parsed.hub]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('hub', hub);
    if (place) params.set('region', place);
    else params.delete('region');
    if (selected?.slug) params.set('zone', selected.slug);
    if (zoneA) params.set('a', zoneA);
    if (zoneB) params.set('b', zoneB);
    params.set('budget', String(budget));
    params.set('currency', code);
    params.set('layer', layer);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [hub, place, selected?.slug, zoneA, zoneB, budget, code, layer]);

  const places = hub === 'AE' ? UAE_EMIRATES : CITY_CAMERAS.filter((item) => item.market === 'MA' && zones.some((zone) => zone.city === item.id));

  function renderMap(target: MarketId, targetZones: ZoneMedian[]) {
    const targetValues: Record<string, number> = {};
    const targetLabels: Record<string, string> = {};
    const targetNames: Record<string, string> = {};
    for (const zone of targetZones) {
      targetValues[zone.slug] = values[zone.slug] ?? 0;
      targetLabels[zone.slug] = labels[zone.slug] ?? '';
      targetNames[zone.slug] = names[zone.slug] ?? zoneNameOf(zone, locale);
    }
    if (!webgl) {
      return (
        <AtlasFallback
          market={target}
          zones={targetZones}
          locale={locale}
          selectedId={selected?.slug ?? ''}
          labels={targetLabels}
          names={targetNames}
          onSelect={chooseZone}
        />
      );
    }
    return (
      <AtlasMap
        market={target}
        place={hub === 'compare' ? defaultPlace(target) : place}
        zones={targetZones}
        metric={layer}
        values={targetValues}
        labels={targetLabels}
        names={targetNames}
        selectedId={selected?.slug ?? ''}
        dimIds={dimIds}
        satellite={satellite}
        pitch3d={pitch3d}
        locale={locale}
        cameraNonce={cameraNonce}
        flyTo={flyTo}
        padding={padding}
        onSelect={chooseZone}
        onPlaceRequest={switchPlace}
        onFail={() => setWebgl(false)}
      />
    );
  }

  const selectedPrice = selected ? medianInCurrency(selected, code, rates) : 0;
  const selectedArea = selected ? areaForBudget(budget, code, selected, rates) : 0;
  const vsCity = selected && cityMedian ? ((selectedPrice - cityMedian) / cityMedian) * 100 : 0;
  const metricValues = Object.values(values).filter((value) => value > 0);
  const legendMin = metricValues.length ? Math.min(...metricValues) : 0;
  const legendMax = metricValues.length ? Math.max(...metricValues) : 1;
  const budgetMin = code === 'AED' ? 400_000 : code === 'EUR' || code === 'USD' ? 80_000 : 800_000;
  const budgetMax = code === 'AED' ? 8_000_000 : code === 'EUR' || code === 'USD' ? 2_000_000 : 20_000_000;

  const controls = (
    <div className="tivela-atlas-glass rounded-[22px] p-3">
      <div className="flex flex-wrap gap-1">
        {(['price', 'yield', 'area'] as HeatMetric[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setLayer(id)}
            className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${layer === id ? (id === 'yield' ? 'bg-[#0f9d6e] text-white' : id === 'area' ? 'bg-[#1d6fd8] text-white' : 'bg-[#111111] text-white') : 'tivela-atlas-chip'}`}
          >
            {id === 'price' ? copy.price : id === 'yield' ? copy.yield : copy.area}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {(['price', 'yield', 'area'] as SortKey[]).map((id) => (
          <button
            key={`sort-${id}`}
            type="button"
            onClick={() => setSort(id)}
            className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${sort === id ? 'bg-[#111111] text-white' : 'tivela-atlas-chip'}`}
          >
            {copy.sort} · {id === 'price' ? copy.sortPrice : id === 'yield' ? copy.sortYield : copy.sortArea}
          </button>
        ))}
      </div>
      <label className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
        {copy.budget} ({code})
        <input
          type="range"
          min={budgetMin}
          max={budgetMax}
          step={code === 'MAD' ? 50_000 : 25_000}
          value={Math.min(budgetMax, Math.max(budgetMin, budget))}
          onChange={(event) => setBudget(Number(event.target.value))}
          className="mt-2 w-full accent-[#3B5BFF]"
        />
      </label>
      <p className="mt-1 text-sm font-semibold tabular-nums" dir="ltr">
        {formatMapNumber(budget, locale)} {code}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        <button type="button" onClick={() => setPitch3d((value) => !value)} className="tivela-atlas-chip min-h-9 rounded-full px-3 text-[11px] font-semibold">
          {pitch3d ? copy.view3d : copy.view2d}
        </button>
        <button type="button" onClick={() => setSatellite((value) => !value)} className="tivela-atlas-chip min-h-9 rounded-full px-3 text-[11px] font-semibold">
          {satellite ? copy.plan : copy.satellite}
        </button>
      </div>
      {compact && hub !== 'compare' ? (
        <div className="tivela-atlas-scroll mt-3 flex gap-1 overflow-x-auto">
          <button type="button" onClick={() => switchPlace('all')} className={`tivela-atlas-chip min-h-9 shrink-0 rounded-full px-3 text-[11px] font-semibold ${place === 'all' ? 'is-on' : ''}`}>
            {copy.wholeCountry}
          </button>
          {places.map((item) => (
            <button
              key={`sheet-${item.id}`}
              type="button"
              onClick={() => switchPlace(item.id)}
              className={`tivela-atlas-chip min-h-9 shrink-0 rounded-full px-3 text-[11px] font-semibold ${place === item.id ? 'is-on' : ''}`}
            >
              {item.label[locale]}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );

  const detail = selected ? (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{selected.cityLabel[locale]}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold">{zoneNameOf(selected, locale)}</h2>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-[16px] bg-white/80 p-3">
          <dt className="text-[11px] text-[#5C5852]">{code}{copy.perSqm}</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[#1d6fd8]">{formatMapNumber(Math.round(selectedPrice), locale)}</dd>
        </div>
        <div className="rounded-[16px] bg-white/80 p-3">
          <dt className="text-[11px] text-[#5C5852]">{copy.yield}</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[#0f9d6e]">{selected.grossYieldPct > 0 ? formatMapPercent(selected.grossYieldPct, locale) : '—'}</dd>
        </div>
        <div className="rounded-[16px] bg-white/80 p-3">
          <dt className="text-[11px] text-[#5C5852]">{copy.cityMedian}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatMapNumber(Math.round(cityMedian), locale)}</dd>
        </div>
        <div className="rounded-[16px] bg-white/80 p-3">
          <dt className="text-[11px] text-[#5C5852]">{copy.vsCity}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatSignedPercent(vsCity, locale)}</dd>
        </div>
        <div className="rounded-[16px] bg-white/80 p-3">
          <dt className="text-[11px] text-[#5C5852]">{copy.area}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatMapNumber(Math.round(selectedArea), locale)} {copy.m2}</dd>
        </div>
        <div className="rounded-[16px] bg-white/80 p-3">
          <dt className="text-[11px] text-[#5C5852]">{copy.yoy}</dt>
          <dd className="mt-1 font-semibold tabular-nums">{formatSignedPercent(selected.yoyDeltaPct, locale)}</dd>
        </div>
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={zonePathOf(selected)} className="rounded-full bg-[#111111] px-3 py-2 text-xs font-semibold text-white">{copy.report}</Link>
        <Link href={`/marche/comparer?a=${selected.slug}${zoneB ? `&b=${zoneB}` : ''}`} className="tivela-atlas-chip rounded-full px-3 py-2 text-xs font-semibold">{copy.compareCta}</Link>
        <Link href={`/simulateur?tab=cout&zone=${selected.slug}`} className="tivela-atlas-chip rounded-full px-3 py-2 text-xs font-semibold">{copy.trueCost}</Link>
      </div>
    </div>
  ) : null;

  return (
    <div className="tivela-atlas relative h-[100dvh] overflow-hidden bg-[#d5e4ee] text-[#111111]" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <h1 className="sr-only">
        {locale === 'en' ? 'Morocco and the Emirates' : locale === 'ar' ? 'المغرب والإمارات' : 'Le Maroc et les Émirats'}
      </h1>

      <div className="absolute inset-0">
        {hub === 'compare' ? (
          <div className="grid h-full grid-cols-1 md:grid-cols-2">
            <div className="relative min-h-[46vh] border-b border-white/50 md:border-b-0 md:border-e">{renderMap('MA', moroccoZones)}</div>
            <div className="relative min-h-[46vh]">{renderMap('AE', uaeZones)}</div>
          </div>
        ) : (
          renderMap(market, visible)
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="pointer-events-auto absolute inset-x-3 top-[4.6rem] flex items-center gap-2 md:hidden">
          <div className="tivela-atlas-glass flex shrink-0 rounded-full p-1">
            {(['MA', 'AE'] as HubId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => switchHub(id)}
                className={`tivela-atlas-chip min-h-10 rounded-full px-3 text-xs font-semibold ${hub === id ? 'is-on' : ''}`}
              >
                {id === 'MA' ? copy.morocco : copy.uae}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            className="tivela-atlas-search h-11 min-w-0 flex-1 rounded-full px-4 text-sm outline-none"
            aria-label={copy.search}
          />
          <button type="button" onClick={() => setFiltersOpen((value) => !value)} className="tivela-atlas-chip min-h-11 shrink-0 rounded-full px-3 text-xs font-semibold">
            {copy.filters}
          </button>
        </div>

        {filtersOpen ? (
          <div className="pointer-events-auto absolute inset-x-3 top-[8.2rem] z-40 md:hidden">
            {controls}
          </div>
        ) : null}

        <div className="pointer-events-auto absolute start-3 top-[4.6rem] hidden max-w-[calc(100%-22rem)] flex-col gap-2 md:top-[5.4rem] md:flex">
          <div className="flex flex-wrap items-center gap-2">
            <div className="tivela-atlas-glass flex rounded-full p-1">
              {(['MA', 'AE', 'compare'] as HubId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchHub(id)}
                  className={`tivela-atlas-chip min-h-10 rounded-full px-3 text-xs font-semibold ${hub === id ? 'is-on' : ''}`}
                >
                  {id === 'MA' ? copy.morocco : id === 'AE' ? copy.uae : copy.compare}
                </button>
              ))}
            </div>
            {hub !== 'compare' ? (
              <button
                type="button"
                onClick={() => switchPlace('all')}
                className={`tivela-atlas-chip min-h-10 rounded-full px-3 text-xs font-semibold ${place === 'all' ? 'is-on' : ''}`}
              >
                {copy.wholeCountry}
              </button>
            ) : null}
          </div>
          {hub !== 'compare' ? (
            <div className="tivela-atlas-glass tivela-atlas-scroll flex max-w-[min(100vw-22rem,720px)] gap-1 overflow-x-auto rounded-full p-1">
              {places.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchPlace(item.id)}
                  className={`tivela-atlas-chip min-h-9 shrink-0 rounded-full px-3 text-[11px] font-semibold ${place === item.id ? 'is-on' : ''}`}
                >
                  {item.label[locale]}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="pointer-events-auto absolute end-3 top-[4.6rem] z-30 hidden w-[min(100%-1.5rem,280px)] flex-col items-stretch gap-2 md:top-[5.4rem] md:flex">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            className="tivela-atlas-search h-11 w-full rounded-full px-4 text-sm outline-none"
            aria-label={copy.search}
          />
          {controls}
        </div>

        <div className="tivela-atlas-glass pointer-events-auto absolute end-3 hidden w-[188px] rounded-[20px] p-3 md:block" style={{ bottom: '11.4rem' }}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.legend}</p>
          <div className="mt-2 h-2 rounded-full" style={{ background: layer === 'yield' ? 'linear-gradient(90deg,#9ad7b8,#0f9d6e)' : layer === 'area' ? 'linear-gradient(90deg,#9ec4f0,#1d6fd8)' : 'linear-gradient(90deg,#9bb0f5,#3B5BFF)' }} />
          <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[#5C5852]" dir="ltr">
            <span>{layer === 'yield' ? formatMapPercent(legendMin, locale) : formatMapNumber(Math.round(legendMin), locale)}</span>
            <span>{layer === 'yield' ? formatMapPercent(legendMax, locale) : formatMapNumber(Math.round(legendMax), locale)}</span>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-[#5C5852]">{copy.indicative}</p>
        </div>

        {emptyEmirate ? (
          <div className="tivela-atlas-glass pointer-events-auto absolute start-1/2 top-36 w-[min(92%,360px)] -translate-x-1/2 rounded-[22px] p-4 text-sm">
            <p>{copy.coverageBody}</p>
            <Link href="/contact" className="mt-3 inline-flex min-h-10 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
              {copy.coverage}
            </Link>
          </div>
        ) : null}

        {selected && hub !== 'compare' ? (
          <aside className="tivela-atlas-glass pointer-events-auto absolute start-3 hidden w-[280px] rounded-[24px] p-4 md:bottom-[9.6rem] md:block">
            {detail}
          </aside>
        ) : null}

        {hub === 'compare' ? (
          <div className="tivela-atlas-glass pointer-events-auto absolute start-1/2 top-36 hidden w-[min(92%,420px)] -translate-x-1/2 rounded-[22px] p-3 md:block">
            <div className="grid grid-cols-2 gap-2">
              <select className="rounded-full bg-white px-3 py-2 text-xs" value={zoneA} onChange={(event) => { setZoneA(event.target.value); chooseZone(event.target.value); }}>
                {zones.map((zone) => (
                  <option key={zone.slug} value={zone.slug}>{zoneNameOf(zone, locale)}</option>
                ))}
              </select>
              <select className="rounded-full bg-white px-3 py-2 text-xs" value={zoneB} onChange={(event) => setZoneB(event.target.value)}>
                <option value="">{copy.compareCta}</option>
                {zones.map((zone) => (
                  <option key={`b-${zone.slug}`} value={zone.slug}>{zoneNameOf(zone, locale)}</option>
                ))}
              </select>
            </div>
          </div>
        ) : null}

        <div className={`pointer-events-auto absolute inset-x-3 md:bottom-4 md:end-28 md:start-[19.5rem] ${compact ? (sheetOpen ? 'bottom-[4.8rem]' : 'bottom-[4.8rem]') : 'bottom-4'}`}>
          {compact && sheetOpen && selected && hub !== 'compare' ? (
            <div
              className="tivela-atlas-glass tivela-atlas-sheet mb-2 max-h-[38vh] overflow-auto rounded-[24px] p-4"
              onPointerDown={(event) => {
                drag.current = { y: event.clientY, open: sheetOpen };
              }}
              onPointerUp={(event) => {
                if (!drag.current) return;
                const delta = event.clientY - drag.current.y;
                if (delta > 40) setSheetOpen(false);
                drag.current = null;
              }}
            >
              <span className="mx-auto mb-2 block h-1.5 w-12 rounded-full bg-[#111111]/20" />
              {detail}
              <p className="mt-3 text-[11px] text-[#5C5852]">{copy.indicative}</p>
            </div>
          ) : null}
          <div
            ref={carouselRef}
            className="tivela-atlas-scroll flex gap-3 overflow-x-auto pb-1 pe-16 md:pe-0"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') carouselRef.current?.scrollBy({ left: 220, behavior: 'smooth' });
              if (event.key === 'ArrowLeft') carouselRef.current?.scrollBy({ left: -220, behavior: 'smooth' });
            }}
          >
            {visible.map((zone) => (
              <button
                key={zone.slug}
                id={`atlas-card-${zone.slug}`}
                type="button"
                onClick={() => chooseZone(zone.slug)}
                className={`tivela-atlas-card shrink-0 ${selected?.slug === zone.slug ? 'is-active' : ''}`}
              >
                <p className="text-[11px] text-[#5C5852]">{zone.cityLabel[locale]}</p>
                <p className="mt-1 font-semibold leading-5">{zoneNameOf(zone, locale)}</p>
                <p className="mt-2 text-sm font-semibold tabular-nums text-[#1d6fd8]" dir="ltr">
                  {formatMapNumber(Math.round(medianInCurrency(zone, code, rates)), locale)} {code}{copy.perSqm}
                </p>
                <p className="mt-1 text-[11px] tabular-nums text-[#0f9d6e]">
                  {zone.grossYieldPct > 0 ? formatMapPercent(zone.grossYieldPct, locale) : '—'}
                </p>
              </button>
            ))}
            {!visible.length && !emptyEmirate ? <p className="rounded-full bg-white/90 px-4 py-3 text-sm text-[#5C5852]">{copy.empty}</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
