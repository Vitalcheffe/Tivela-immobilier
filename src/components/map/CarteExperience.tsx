'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { convert } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import type { ZoneMedian } from '@/lib/data';
import { readVisitorIntent, writeVisitorIntent } from '@/lib/visitor-intent';
import { zoneNameOf, zonePathOf } from '@/lib/market/zone-label';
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
import { heatValueForZone, type PriceSnapshotRow } from '@/features/market-data/heat';
import { rentStockPathOpen } from '@/lib/rent-path';
import type { HeatIntent, HeatType, ListingPriceCell } from '@/features/market-data/stats';
import type { PublicIntelRow } from '@/lib/market-intel/public';
import './atlas.css';

type SortKey = 'price' | 'yield' | 'area';
type SheetSnap = 'closed' | 'mid' | 'full';
type PanelId = 'detail' | 'filters' | null;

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

const PANEL_COPY = {
  fr: {
    detail: 'Zone',
    filters: 'Filtres',
    place: 'Pays et ville',
    indicator: 'Indicateur',
    sort: 'Tri',
    budget: 'Budget',
    display: 'Affichage',
    sale: 'Vente',
    rent: 'Location',
    neuf: 'Neuf',
    type: 'Type',
    all: 'Tous',
    apartment: 'Appartement',
    villa: 'Villa',
    period: 'Période',
    latest: 'Dernière lecture',
    carousel: 'Quartiers',
    hideCarousel: 'Replier la liste',
    showCarousel: 'Afficher la liste',
    insufficient: 'Données insuffisantes pour ce filtre.'
  },
  en: {
    detail: 'Zone',
    filters: 'Filters',
    place: 'Country and city',
    indicator: 'Indicator',
    sort: 'Sort',
    budget: 'Budget',
    display: 'Display',
    sale: 'Sale',
    rent: 'Rent',
    neuf: 'New-build',
    type: 'Type',
    all: 'All',
    apartment: 'Apartment',
    villa: 'Villa',
    period: 'Period',
    latest: 'Latest reading',
    carousel: 'Neighbourhoods',
    hideCarousel: 'Collapse list',
    showCarousel: 'Show list',
    insufficient: 'Not enough data for this filter.'
  },
  ar: {
    detail: 'المنطقة',
    filters: 'عوامل التصفية',
    place: 'البلد والمدينة',
    indicator: 'المؤشر',
    sort: 'الترتيب',
    budget: 'الميزانية',
    display: 'العرض',
    sale: 'بيع',
    rent: 'كراء',
    neuf: 'جديد',
    type: 'النوع',
    all: 'الكل',
    apartment: 'شقة',
    villa: 'فيلا',
    period: 'الفترة',
    latest: 'آخر قراءة',
    carousel: 'الأحياء',
    hideCarousel: 'طي القائمة',
    showCarousel: 'إظهار القائمة',
    insufficient: 'البيانات غير كافية لهذا المرشح.'
  }
} as const;

export function CarteExperience({
  locale,
  zones,
  initialHub,
  initialZone,
  initialRegion,
  initialA,
  initialB,
  initialBudget,
  initialCurrency,
  listings = [],
  intel = [],
  snapshots = [],
  periods = []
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
  listings?: ListingPriceCell[];
  intel?: PublicIntelRow[];
  snapshots?: PriceSnapshotRow[];
  periods?: string[];
}) {
  const copy = ATLAS_COPY[locale];
  const ui = PANEL_COPY[locale];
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
  const [intent, setIntent] = useState<HeatIntent>('sale');
  const [heatType, setHeatType] = useState<HeatType>('all');
  const [period, setPeriod] = useState('');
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
  const intentReady = useRef(false);
  const [webgl, setWebgl] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [cameraNonce, setCameraNonce] = useState(0);
  const [flyTo, setFlyTo] = useState<{ lng: number; lat: number; zoom?: number } | null>(null);
  const [compact, setCompact] = useState(false);
  const [detailOpen, setDetailOpen] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<PanelId>(null);
  const [sheetSnap, setSheetSnap] = useState<SheetSnap>('closed');
  const [carouselOpen, setCarouselOpen] = useState(true);
  const [accordion, setAccordion] = useState('place');
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselBoxRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; snap: SheetSnap } | null>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setMapReady(true), { timeout: 700 })
      : window.setTimeout(() => setMapReady(true), 180);
    const sync = () => {
      const nextCompact = window.innerWidth < 768;
      setCompact(nextCompact);
      if (nextCompact) {
        setDetailOpen(false);
        setFiltersOpen(false);
      }
    };
    sync();
    window.addEventListener('resize', sync);
    document.body.classList.add('tivela-carte-page');
    return () => {
      if (window.cancelIdleCallback && typeof idle === 'number') window.cancelIdleCallback(idle);
      else window.clearTimeout(idle as number);
      window.removeEventListener('resize', sync);
      document.body.classList.remove('tivela-carte-page');
      document.body.classList.remove('tivela-carte-sheet');
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('tivela-carte-sheet', compact && (sheetSnap !== 'closed' || filtersOpen));
  }, [compact, sheetSnap, filtersOpen]);

  // La mention d'attribution de la carte reste au-dessus du carrousel, quelle que soit sa hauteur.
  useEffect(() => {
    const root = rootRef.current;
    const box = carouselBoxRef.current;
    if (!root || !box) return;
    const update = () => {
      if (box.getBoundingClientRect().height === 0) {
        root.style.removeProperty('--carte-carousel-offset');
        return;
      }
      const offset = root.getBoundingClientRect().bottom - box.getBoundingClientRect().top + 8;
      root.style.setProperty('--carte-carousel-offset', `${Math.round(offset)}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [compact, carouselOpen, sheetSnap, filtersOpen]);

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

  const heatCells = useMemo(() => {
    const next: Record<string, ReturnType<typeof heatValueForZone>> = {};
    for (const zone of visible) {
      next[zone.slug] = heatValueForZone({
        zone,
        intent,
        type: heatType,
        listings,
        intel,
        snapshots,
        period: period || null
      });
    }
    return next;
  }, [visible, intent, heatType, listings, intel, snapshots, period]);

  const values = useMemo(() => {
    const next: Record<string, number> = {};
    for (const zone of visible) {
      if (layer === 'yield') next[zone.slug] = zone.grossYieldPct;
      else if (layer === 'area') next[zone.slug] = areaForBudget(budget, code, zone, rates);
      else {
        const cell = heatCells[zone.slug];
        next[zone.slug] = cell?.value != null ? convert(cell.value, zone.currency, code, rates) : 0;
      }
    }
    return next;
  }, [visible, layer, budget, code, rates, heatCells]);

  const labels = useMemo(() => {
    const next: Record<string, string> = {};
    for (const zone of visible) {
      if (layer === 'yield') next[zone.slug] = zone.grossYieldPct > 0 ? formatMapPercent(zone.grossYieldPct, locale) : '—';
      else if (layer === 'area') next[zone.slug] = `${formatMapNumber(Math.round(areaForBudget(budget, code, zone, rates)), locale)} m²`;
      else {
        const cell = heatCells[zone.slug];
        next[zone.slug] = cell?.value != null ? formatMapNumber(Math.round(convert(cell.value, zone.currency, code, rates)), locale) : '—';
      }
    }
    return next;
  }, [visible, layer, budget, code, rates, locale, heatCells]);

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
    ? { top: 118, bottom: sheetSnap === 'full' ? 320 : sheetSnap === 'mid' ? 220 : carouselOpen ? 168 : 96, left: 16, right: 16 }
    : {
        top: 108,
        bottom: carouselOpen ? 148 : 72,
        left: detailOpen ? 312 : 28,
        right: filtersOpen ? 312 : 28
      };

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
      if (window.innerWidth < 768) {
        setMobilePanel('detail');
        setSheetSnap('mid');
        setFiltersOpen(false);
      } else {
        setDetailOpen(true);
      }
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

  const applyPlaceValue = (value: string) => {
    if (value === 'compare') {
      switchHub('compare');
      return;
    }
    const [nextHub, nextPlace] = value.split(':') as [HubId, string];
    if (nextHub !== hub) {
      setHub(nextHub);
      setFlyTo(null);
      setCameraNonce((n) => n + 1);
    }
    setPlace(nextPlace);
    if (nextPlace !== 'all') {
      const first = zones.find((zone) => zone.country === nextHub && (nextHub === 'AE' ? (zone.emirate ?? zone.city) === nextPlace : zone.city === nextPlace));
      if (first) setSelectedId(first.slug);
    }
  };

  useEffect(() => {
    if (!parsed.budget) return;
    const from = parsed.currency ?? code;
    setBudget(Math.round(convert(parsed.budget, from, code, rates)));
  }, [parsed.budget, parsed.currency, code, rates]);

  useEffect(() => {
    if (intentReady.current) return;
    intentReady.current = true;
    if (initialBudget) return;
    const saved = readVisitorIntent();
    if (!saved) return;
    setBudget(Math.round(convert(saved.budget, saved.currency, code, rates)));
    // La zone mémorisée ne remplace une zone ou une ville explicitement demandées dans l'URL,
    // et quand elle s'applique, la région et le hub suivent (sinon : panneau Dubaï, carte Casablanca).
    if (saved.zone && !parsed.zoneSlug && !parsed.city) {
      const zone = zones.find((item) => item.slug === saved.zone);
      if (zone) {
        setSelectedId(zone.slug);
        setZoneA(zone.slug);
        if (hub !== 'compare') setHub(zone.country);
        setPlace(zone.country === 'AE' ? zone.emirate ?? zone.city : zone.city);
      }
    }
    // Restauration au premier montage uniquement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, initialBudget, rates]);

  useEffect(() => {
    if (!intentReady.current) return;
    writeVisitorIntent({
      budget,
      currency: code,
      zone: selectedId,
      maZone: zones.find((zone) => zone.slug === selectedId)?.country === 'MA' ? selectedId : undefined,
      aeZone: zones.find((zone) => zone.slug === selectedId)?.country === 'AE' ? selectedId : undefined
    });
  }, [budget, code, selectedId, zones]);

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

  const moroccoPlaces = CITY_CAMERAS.filter((item) => item.market === 'MA' && zones.some((zone) => zone.city === item.id));
  const uaePlaces = UAE_EMIRATES;
  const placeValue = hub === 'compare' ? 'compare' : `${hub}:${place}`;

  function renderMap(target: MarketId, targetZones: ZoneMedian[]) {
    const targetValues: Record<string, number> = {};
    const targetLabels: Record<string, string> = {};
    const targetNames: Record<string, string> = {};
    for (const zone of targetZones) {
      targetValues[zone.slug] = values[zone.slug] ?? 0;
      targetLabels[zone.slug] = labels[zone.slug] ?? '';
      targetNames[zone.slug] = names[zone.slug] ?? zoneNameOf(zone, locale);
    }
    if (!mapReady) {
      return <div className="h-full min-h-[100dvh] w-full bg-[#d5e4ee]" aria-hidden />;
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
  const insufficientHeat = layer === 'price' && visible.length > 0 && visible.every((zone) => heatCells[zone.slug]?.source === 'insufficient');

  function openDetail() {
    if (compact) {
      setMobilePanel('detail');
      setSheetSnap((snap) => (snap === 'closed' ? 'mid' : snap));
      setFiltersOpen(false);
    } else {
      setDetailOpen(true);
    }
  }

  function openFilters() {
    if (compact) {
      setMobilePanel('filters');
      setSheetSnap('closed');
      setFiltersOpen(true);
    } else {
      setFiltersOpen((value) => !value);
    }
  }

  const detail = selected ? (
    <div className="min-w-0">
      <p className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{selected.cityLabel[locale]}</p>
      <h2 className="mt-1 truncate font-display text-2xl font-semibold">{zoneNameOf(selected, locale)}</h2>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="min-w-0 rounded-[16px] bg-white/80 p-3">
          <dt className="truncate text-[11px] text-[#5C5852]">{code}{copy.perSqm}</dt>
          <dd className="mt-1 truncate font-semibold tabular-nums text-[#1d6fd8]">{formatMapNumber(Math.round(selectedPrice), locale)}</dd>
        </div>
        <div className="min-w-0 rounded-[16px] bg-white/80 p-3">
          <dt className="truncate text-[11px] text-[#5C5852]">{copy.yield}</dt>
          <dd className="mt-1 truncate font-semibold tabular-nums text-[#0f9d6e]">{selected.grossYieldPct > 0 ? formatMapPercent(selected.grossYieldPct, locale) : '—'}</dd>
        </div>
        <div className="min-w-0 rounded-[16px] bg-white/80 p-3">
          <dt className="truncate text-[11px] text-[#5C5852]">{copy.cityMedian}</dt>
          <dd className="mt-1 truncate font-semibold tabular-nums">{formatMapNumber(Math.round(cityMedian), locale)}</dd>
        </div>
        <div className="min-w-0 rounded-[16px] bg-white/80 p-3">
          <dt className="truncate text-[11px] text-[#5C5852]">{copy.vsCity}</dt>
          <dd className="mt-1 truncate font-semibold tabular-nums">{formatSignedPercent(vsCity, locale)}</dd>
        </div>
        <div className="min-w-0 rounded-[16px] bg-white/80 p-3">
          <dt className="truncate text-[11px] text-[#5C5852]">{copy.area}</dt>
          <dd className="mt-1 truncate font-semibold tabular-nums">{formatMapNumber(Math.round(selectedArea), locale)} {copy.m2}</dd>
        </div>
        <div className="min-w-0 rounded-[16px] bg-white/80 p-3">
          <dt className="truncate text-[11px] text-[#5C5852]">{copy.yoy}</dt>
          <dd className="mt-1 truncate font-semibold tabular-nums">{formatSignedPercent(selected.yoyDeltaPct, locale)}</dd>
        </div>
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        <TransitionLink href={zonePathOf(selected)} className="rounded-full bg-[#111111] px-3 py-2 text-xs font-semibold text-white" style={{ viewTransitionName: `zone-${selected.slug}` }}>{copy.report}</TransitionLink>
        <Link href={`/marche/comparer?a=${selected.slug}${zoneB ? `&b=${zoneB}` : ''}`} className="tivela-atlas-chip rounded-full px-3 py-2 text-xs font-semibold">{copy.compareCta}</Link>
        <Link href={`/simulateur?tab=cout&zone=${selected.slug}`} className="tivela-atlas-chip rounded-full px-3 py-2 text-xs font-semibold">{copy.trueCost}</Link>
      </div>
      <p className="mt-3 text-[11px] leading-4 text-[#5C5852]">{copy.indicative}</p>
    </div>
  ) : null;

  const filters = (
    <div className="tivela-atlas-accordion">
      <AccordionSection id="place" title={ui.place} open={accordion === 'place'} onToggle={setAccordion}>
        <label className="block text-sm">
          <span className="sr-only">{ui.place}</span>
          <select
            value={placeValue}
            onChange={(event) => applyPlaceValue(event.target.value)}
            className="mt-1 w-full min-h-11 rounded-full border border-[#E7E3DC] bg-white px-3 text-base md:text-sm"
          >
            <optgroup label={copy.morocco}>
              <option value="MA:all">{copy.wholeCountry} · {copy.morocco}</option>
              {moroccoPlaces.map((item) => (
                <option key={item.id} value={`MA:${item.id}`}>{item.label[locale]}</option>
              ))}
            </optgroup>
            <optgroup label={copy.uae}>
              <option value="AE:all">{copy.wholeCountry} · {copy.uae}</option>
              {uaePlaces.map((item) => (
                <option key={item.id} value={`AE:${item.id}`}>{item.label[locale]}</option>
              ))}
            </optgroup>
            <option value="compare">{copy.compare}</option>
          </select>
        </label>
      </AccordionSection>

      <AccordionSection id="indicator" title={ui.indicator} open={accordion === 'indicator'} onToggle={setAccordion}>
        <div className="flex flex-wrap gap-1">
          {(['price', 'yield', 'area'] as HeatMetric[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setLayer(id)}
              className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${layer === id ? 'bg-[#111111] text-white' : 'tivela-atlas-chip'}`}
            >
              {id === 'price' ? copy.price : id === 'yield' ? copy.yield : copy.area}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {([
            ['sale', ui.sale],
            ...(rentStockPathOpen() ? ([['rent', ui.rent]] as const) : []),
            ['off_plan', ui.neuf]
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setIntent(id)}
              className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${intent === id ? 'bg-[#111111] text-white' : 'tivela-atlas-chip'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {([
            ['all', ui.all],
            ['apartment', ui.apartment],
            ['villa', ui.villa]
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setHeatType(id)}
              className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${heatType === id ? 'bg-[#111111] text-white' : 'tivela-atlas-chip'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
          {ui.period}
          <select value={period} onChange={(event) => setPeriod(event.target.value)} className="mt-2 w-full min-h-11 rounded-full border border-[#E7E3DC] bg-white px-3 text-base md:text-sm">
            <option value="">{ui.latest}</option>
            {periods.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        {insufficientHeat ? <p className="mt-2 text-xs text-[#5C5852]">{ui.insufficient}</p> : null}
      </AccordionSection>

      <AccordionSection id="sort" title={ui.sort} open={accordion === 'sort'} onToggle={setAccordion}>
        <div className="flex flex-wrap gap-1">
          {(['price', 'yield', 'area'] as SortKey[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSort(id)}
              className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${sort === id ? 'bg-[#111111] text-white' : 'tivela-atlas-chip'}`}
            >
              {id === 'price' ? copy.sortPrice : id === 'yield' ? copy.sortYield : copy.sortArea}
            </button>
          ))}
        </div>
      </AccordionSection>

      <AccordionSection id="budget" title={ui.budget} open={accordion === 'budget'} onToggle={setAccordion}>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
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
      </AccordionSection>

      <AccordionSection id="display" title={ui.display} open={accordion === 'display'} onToggle={setAccordion}>
        <div className="flex flex-wrap gap-1">
          <button type="button" onClick={() => setPitch3d((value) => !value)} className="tivela-atlas-chip min-h-9 rounded-full px-3 text-[11px] font-semibold">
            {pitch3d ? copy.view3d : copy.view2d}
          </button>
          <button type="button" onClick={() => setSatellite((value) => !value)} className="tivela-atlas-chip min-h-9 rounded-full px-3 text-[11px] font-semibold">
            {satellite ? copy.plan : copy.satellite}
          </button>
        </div>
        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.legend}</p>
          <div className="mt-2 h-2 rounded-full" style={{ background: layer === 'yield' ? 'linear-gradient(90deg,#9ad7b8,#0f9d6e)' : layer === 'area' ? 'linear-gradient(90deg,#9ec4f0,#1d6fd8)' : 'linear-gradient(90deg,#9bb0f5,#3B5BFF)' }} />
          <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[#5C5852]" dir="ltr">
            <span>{layer === 'yield' ? formatMapPercent(legendMin, locale) : formatMapNumber(Math.round(legendMin), locale)}</span>
            <span>{layer === 'yield' ? formatMapPercent(legendMax, locale) : formatMapNumber(Math.round(legendMax), locale)}</span>
          </div>
        </div>
      </AccordionSection>
    </div>
  );

  const sheetHeight = sheetSnap === 'full' ? '78dvh' : sheetSnap === 'mid' ? '42dvh' : '0px';

  return (
    <div ref={rootRef} className="tivela-atlas relative h-[100dvh] overflow-hidden bg-[#d5e4ee] text-[#111111]" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <h1 className="sr-only">
        {locale === 'en' ? 'Morocco and the Emirates' : locale === 'ar' ? 'المغرب والإمارات' : 'Le Maroc et les Émirats'}
      </h1>

      <div className="absolute inset-0 z-0">
        {hub === 'compare' ? (
          <div className="grid h-full grid-cols-1 md:grid-cols-2">
            <div className="relative min-h-[46vh] border-b border-white/50 md:border-b-0 md:border-e">{renderMap('MA', moroccoZones)}</div>
            <div className="relative min-h-[46vh]">{renderMap('AE', uaeZones)}</div>
          </div>
        ) : (
          renderMap(market, visible)
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[5.6rem] z-30 px-3 md:top-[5.6rem]">
        <div className="pointer-events-auto mx-auto flex max-w-[1180px] items-center gap-2">
          <button type="button" onClick={openDetail} className="tivela-atlas-chip min-h-11 shrink-0 rounded-full px-3 text-xs font-semibold">
            {ui.detail}
          </button>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            className="tivela-atlas-search h-11 min-w-0 flex-1 rounded-full px-4 text-base outline-none md:text-sm"
            aria-label={copy.search}
          />
          <button type="button" onClick={openFilters} className="tivela-atlas-chip min-h-11 shrink-0 rounded-full px-3 text-xs font-semibold">
            {ui.filters}
          </button>
        </div>
      </div>

      {emptyEmirate ? (
        <div className="tivela-atlas-glass pointer-events-auto absolute start-1/2 top-36 z-30 w-[min(92%,360px)] -translate-x-1/2 rounded-[22px] p-4 text-sm">
          <p>{copy.coverageBody}</p>
          <Link href="/contact" className="mt-3 inline-flex min-h-10 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
            {copy.coverage}
          </Link>
        </div>
      ) : null}

      {hub === 'compare' ? (
        <div className="tivela-atlas-glass pointer-events-auto absolute start-1/2 top-36 z-30 hidden w-[min(92%,420px)] -translate-x-1/2 rounded-[22px] p-3 md:block">
          <div className="grid grid-cols-2 gap-2">
            <select className="min-h-11 rounded-full bg-white px-3 text-xs" value={zoneA} onChange={(event) => { setZoneA(event.target.value); chooseZone(event.target.value); }}>
              {zones.map((zone) => (
                <option key={zone.slug} value={zone.slug}>{zoneNameOf(zone, locale)}</option>
              ))}
            </select>
            <select className="min-h-11 rounded-full bg-white px-3 text-xs" value={zoneB} onChange={(event) => setZoneB(event.target.value)}>
              <option value="">{copy.compareCta}</option>
              {zones.map((zone) => (
                <option key={`b-${zone.slug}`} value={zone.slug}>{zoneNameOf(zone, locale)}</option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      <aside
        className={`tivela-atlas-panel tivela-atlas-panel-start ${detailOpen && !compact ? 'is-open' : ''}`}
        aria-hidden={!detailOpen || compact}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{ui.detail}</p>
          <button type="button" className="tivela-atlas-chip rounded-full px-3 py-1 text-xs font-semibold" onClick={() => setDetailOpen(false)}>
            {copy.close}
          </button>
        </div>
        <div className="tivela-atlas-panel-body">{detail}</div>
      </aside>

      <aside
        className={`tivela-atlas-panel tivela-atlas-panel-end ${filtersOpen && !compact ? 'is-open' : ''}`}
        aria-hidden={!filtersOpen || compact}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{ui.filters}</p>
          <button type="button" className="tivela-atlas-chip rounded-full px-3 py-1 text-xs font-semibold" onClick={() => setFiltersOpen(false)}>
            {copy.close}
          </button>
        </div>
        <div className="tivela-atlas-panel-body">{filters}</div>
      </aside>

      {compact && mobilePanel === 'filters' && filtersOpen ? (
        <div className="tivela-atlas-sheet-mobile z-40">
          <button type="button" className="absolute inset-0 bg-black/25" aria-label={copy.close} onClick={() => { setFiltersOpen(false); setMobilePanel(null); }} />
          <div className="tivela-atlas-glass absolute inset-x-0 bottom-0 max-h-[78dvh] overflow-hidden rounded-t-[24px] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">{ui.filters}</p>
              <button type="button" className="inline-flex min-h-11 items-center px-2 text-sm" onClick={() => { setFiltersOpen(false); setMobilePanel(null); }}>{copy.close}</button>
            </div>
            <div className="max-h-[64dvh] overflow-y-auto pb-8">{filters}</div>
          </div>
        </div>
      ) : null}

      {compact && selected && hub !== 'compare' && !filtersOpen ? (
        <div
          className="tivela-atlas-glass pointer-events-auto absolute inset-x-0 z-40 overflow-hidden rounded-t-[24px] transition-[height] duration-300"
          style={{ height: sheetSnap === 'closed' ? '3.4rem' : sheetHeight, bottom: 'calc(3.75rem + env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            className="flex h-[3.4rem] w-full flex-col items-center justify-center"
            onClick={() => {
              setMobilePanel('detail');
              setFiltersOpen(false);
              setSheetSnap((snap) => (snap === 'closed' ? 'mid' : snap === 'mid' ? 'full' : 'closed'));
            }}
            onPointerDown={(event) => {
              drag.current = { y: event.clientY, snap: sheetSnap };
            }}
            onPointerUp={(event) => {
              if (!drag.current) return;
              const delta = event.clientY - drag.current.y;
              if (delta < -36) setSheetSnap(drag.current.snap === 'closed' ? 'mid' : 'full');
              if (delta > 36) setSheetSnap(drag.current.snap === 'full' ? 'mid' : 'closed');
              drag.current = null;
            }}
          >
            <span className="h-1.5 w-12 rounded-full bg-[#111111]/20" />
            <span className="mt-1 max-w-[80%] truncate text-xs font-semibold">{zoneNameOf(selected, locale)}</span>
          </button>
          {sheetSnap !== 'closed' ? <div className="h-[calc(100%-3.4rem)] overflow-y-auto px-4 pb-6">{detail}</div> : null}
        </div>
      ) : null}

      <div ref={carouselBoxRef} className={`pointer-events-auto absolute inset-x-3 z-20 ${compact ? 'bottom-[8.4rem]' : 'bottom-4'} ${compact && sheetSnap !== 'closed' ? 'hidden' : ''}`}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <button
            type="button"
            className="tivela-atlas-chip inline-flex min-h-11 items-center rounded-full px-3 py-1.5 text-[11px] font-semibold"
            onClick={() => setCarouselOpen((value) => !value)}
          >
            {carouselOpen ? ui.hideCarousel : ui.showCarousel}
          </button>
        </div>
        {carouselOpen ? (
          <div
            ref={carouselRef}
            className="tivela-atlas-scroll flex gap-3 overflow-x-auto pb-1 pe-4"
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
                <p className="truncate text-[11px] text-[#5C5852]">{zone.cityLabel[locale]}</p>
                <p className="mt-1 truncate font-semibold leading-5">{zoneNameOf(zone, locale)}</p>
                <p className="mt-2 truncate text-sm font-semibold tabular-nums text-[#1d6fd8]" dir="ltr">
                  {formatMapNumber(Math.round(medianInCurrency(zone, code, rates)), locale)} {code}{copy.perSqm}
                </p>
                <p className="mt-1 truncate text-[11px] tabular-nums text-[#0f9d6e]">
                  {zone.grossYieldPct > 0 ? formatMapPercent(zone.grossYieldPct, locale) : '—'}
                </p>
              </button>
            ))}
            {!visible.length && !emptyEmirate ? <p className="rounded-full bg-white/90 px-4 py-3 text-sm text-[#5C5852]">{copy.empty}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function AccordionSection({
  id,
  title,
  open,
  onToggle,
  children
}: {
  id: string;
  title: string;
  open: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-[#E7E3DC] py-2">
      <button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 py-1 text-start text-sm font-semibold" onClick={() => onToggle(open ? '' : id)}>
        <span className="min-w-0 flex-1 truncate">{title}</span>
        <span aria-hidden>{open ? '–' : '+'}</span>
      </button>
      {open ? <div className="pb-2 pt-1">{children}</div> : null}
    </div>
  );
}
