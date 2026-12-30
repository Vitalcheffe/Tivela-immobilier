'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { Property } from '@/lib/types';
import { AtlasMap } from './AtlasMapLoader';
import { AtlasFallback } from './AtlasFallbackLoader';
import { hasWebGL, poisForView, zoneThumb, type HeatMetric } from './AtlasMap';
import { ATLAS_COPY } from './atlas-copy';
import { toAtlasListing, type AtlasListing } from './atlas-catalog';
import { haversineKm, pointInPolygon, type MarketId } from './atlas-geo';
import { TOUR_STOPS, type LightMood } from './atlas-mission';
import { readPrefs, toggleShortlist, writePrefs } from './atlas-prefs';
import { InvestmentComparator } from './InvestmentComparator';
import {
  DEFAULT_BUDGET,
  DEFAULT_ZONE_A,
  DEFAULT_ZONE_B,
  ZONES,
  canonicalZoneId,
  clampBudget,
  filterZones,
  formatInt,
  formatMoney,
  formatUnitPrice,
  parseHub,
  parseZoneId,
  sortZones,
  tLocal,
  zonePlace,
  type AssetKind,
  type CarteLocale,
  type HubId,
  type MapZone,
  type PriceUnit,
  type SortKey
} from './zones';
import './atlas.css';

type Intent = 'buy' | 'rent' | 'invest';
type Mode = 'zones' | 'listings';

interface SavedSearch {
  id: string;
  label: string;
  hub: HubId;
  place: string;
  query: string;
}

const SAVE_KEY = 'tivela-atlas-searches';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function CarteExperience({
  locale,
  zones: zonesProp,
  listings: listingRows,
  initialA,
  initialB,
  initialBudget,
  initialHub,
  initialRegion,
  initialZone,
  initialIntent,
  initialType,
  initialSelected,
  initialCurrency
}: {
  locale: CarteLocale;
  zones?: MapZone[];
  listings?: Property[];
  initialA?: string;
  initialB?: string;
  initialBudget?: string;
  initialHub?: string;
  initialRegion?: string;
  initialZone?: string;
  initialIntent?: string;
  initialType?: string;
  initialSelected?: string;
  initialCurrency?: string;
}) {
  const atlas = ATLAS_COPY[locale];
  const { rates } = useCurrency();
  const zones = zonesProp?.length ? zonesProp : ZONES;
  const zoneById = useMemo(() => Object.fromEntries(zones.map((zone) => [zone.id, zone])), [zones]);
  const listings = useMemo(() => (listingRows ?? []).map((row) => toAtlasListing(row, rates)), [listingRows, rates]);
  const listingModeAvailable = listings.length > 0;

  const [hub, setHub] = useState<HubId>(() => parseHub(initialHub));
  const [place, setPlace] = useState(initialRegion || (parseHub(initialHub) === 'AE' ? 'dubai' : 'casablanca'));
  const [unit, setUnit] = useState<PriceUnit>(initialCurrency === 'AED' || initialCurrency === 'EUR' ? initialCurrency : 'MAD');
  const [intent, setIntent] = useState<Intent>(initialIntent === 'rent' || initialIntent === 'invest' ? initialIntent : 'buy');
  const [asset, setAsset] = useState<AssetKind | 'all'>(
    initialType === 'villa' || initialType === 'appartement' || initialType === 'terrain' ? initialType : 'all'
  );
  const [sort, setSort] = useState<SortKey>('price');
  const [mode, setMode] = useState<Mode>(listingModeAvailable ? 'listings' : 'zones');
  const [query, setQuery] = useState('');
  const [beds, setBeds] = useState(0);
  const [areaMin, setAreaMin] = useState(0);
  const [areaMax, setAreaMax] = useState(0);
  const [floors, setFloors] = useState(0);
  const [priceMin] = useState(0);
  const [priceMax] = useState(0);
  const [selectedZoneId, setSelectedZoneId] = useState(() =>
    parseZoneId(initialZone || initialSelected || initialA, 'anfa-prestige')
  );
  const [selectedListing, setSelectedListing] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [zoneA, setZoneA] = useState(() => parseZoneId(initialA, DEFAULT_ZONE_A));
  const [zoneB, setZoneB] = useState(() => parseZoneId(initialB, DEFAULT_ZONE_B));
  const [budgetMad, setBudgetMad] = useState(() => clampBudget(initialBudget ? Number(initialBudget) : DEFAULT_BUDGET));
  const [view3d, setView3d] = useState(true);
  const [satellite, setSatellite] = useState(false);
  const [heat, setHeat] = useState<HeatMetric>('price');
  const [showPois, setShowPois] = useState(true);
  const [drawMode, setDrawMode] = useState(false);
  const [polygon, setPolygon] = useState<[number, number][] | null>(null);
  const [iso, setIso] = useState<GeoJSON.FeatureCollection | GeoJSON.Feature | null>(null);
  const [, setIsoError] = useState<string | null>(null);
  const [isoMinutes] = useState(15);
  const [isoMode] = useState<'auto' | 'pedestrian'>('auto');
  const [commuteArmed, setCommuteArmed] = useState(false);
  const [viewport, setViewport] = useState<{ zones: string[]; listings: string[] } | null>(null);
  const [searchArea, setSearchArea] = useState(false);
  const [cameraNonce, setCameraNonce] = useState(0);
  const [flyTo, setFlyTo] = useState<{ lng: number; lat: number; zoom: number } | null>(null);
  const [webgl, setWebgl] = useState(true);
  const [layersOpen, setLayersOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState(false);
  const [saved, setSaved] = useState<SavedSearch[]>([]);
  const [lightMood, setLightMood] = useState<LightMood>('day');
  const [showColumns, setShowColumns] = useState(true);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [battleOpen, setBattleOpen] = useState(false);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [shareCopied, setShareCopied] = useState(false);
  const [budgetLens, setBudgetLens] = useState(true);
  const cameras = useRef<Partial<Record<MarketId, { place: string }>>>({});
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
    setSaved(readJson<SavedSearch[]>(SAVE_KEY, []));
    const prefs = readPrefs();
    setShortlist(prefs.shortlist);
    if (!initialBudget && prefs.budget) setBudgetMad(clampBudget(prefs.budget));
    if (!initialHub && prefs.hub) setHub(prefs.hub);
    if (!initialCurrency && (prefs.currency === 'MAD' || prefs.currency === 'AED' || prefs.currency === 'EUR')) setUnit(prefs.currency);
    if (!initialIntent && (prefs.intent === 'buy' || prefs.intent === 'rent' || prefs.intent === 'invest')) setIntent(prefs.intent);
    const sync = () => setShortlist(readPrefs().shortlist);
    window.addEventListener('tivela:prefs', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('tivela:prefs', sync);
      window.removeEventListener('storage', sync);
    };
  }, [initialBudget, initialCurrency, initialHub, initialIntent]);

  useEffect(() => {
    writePrefs({
      hub,
      budget: budgetMad,
      currency: unit,
      intent
    });
  }, [hub, budgetMad, unit, intent]);

  useEffect(() => {
    if (!listingModeAvailable) setMode('zones');
  }, [listingModeAvailable]);

  const market: MarketId = hub === 'AE' ? 'AE' : 'MA';
  const marketZones = useMemo(() => {
    const scoped = filterZones(zones, hub === 'compare' ? 'all' : market, asset, place === 'all' ? 'all' : place);
    const needle = query.trim().toLowerCase();
    return sortZones(
      scoped.filter((zone) => {
        if (searchArea && viewport && !viewport.zones.includes(zone.id)) return false;
        if (polygon && polygon.length >= 3 && !pointInPolygon(zone.lng, zone.lat, polygon)) return false;
        if (priceMin && zone.medianMadSqm < priceMin) return false;
        if (priceMax && zone.medianMadSqm > priceMax) return false;
        if (!needle) return true;
        return `${tLocal(zone.name, locale)} ${tLocal(zone.cityName, locale)} ${zone.id}`.toLowerCase().includes(needle);
      }),
      sort
    );
  }, [zones, hub, market, asset, place, query, searchArea, viewport, polygon, priceMin, priceMax, locale, sort]);

  const marketListings = useMemo(() => {
    return listings.filter((listing) => {
      if (hub !== 'compare' && listing.market !== market) return false;
      if (place !== 'all' && listing.city !== place && listing.neighborhood !== place) return false;
      if (intent === 'rent' && listing.intent !== 'rent') return false;
      if (intent === 'buy' && listing.intent === 'rent') return false;
      if (asset === 'villa' && listing.category !== 'villa') return false;
      if (asset === 'appartement' && listing.category !== 'off_plan' && listing.category !== 'penthouse') return false;
      if (asset === 'terrain' && listing.category !== 'terrain') return false;
      if (beds && listing.beds < beds) return false;
      if (areaMin && listing.surface < areaMin) return false;
      if (areaMax && listing.surface > areaMax) return false;
      if (floors && listing.floors < floors) return false;
      if (priceMin && listing.priceMad < priceMin) return false;
      if (priceMax && listing.priceMad > priceMax) return false;
      if (searchArea && viewport && !viewport.listings.includes(listing.slug)) return false;
      if (polygon && polygon.length >= 3 && !pointInPolygon(listing.lng, listing.lat, polygon)) return false;
      const needle = query.trim().toLowerCase();
      if (needle && !`${tLocal(listing.title, locale)} ${listing.city} ${listing.neighborhood}`.toLowerCase().includes(needle)) {
        return false;
      }
      return true;
    });
  }, [listings, hub, market, place, intent, asset, beds, areaMin, areaMax, floors, priceMin, priceMax, searchArea, viewport, polygon, query, locale]);

  const moroccoZones = marketZones.filter((zone) => zone.market === 'MA');
  const uaeZones = marketZones.filter((zone) => zone.market === 'AE');
  const selectedZone = (selectedZoneId && zoneById[canonicalZoneId(selectedZoneId)]) || marketZones[0] || null;
  const histogram = useMemo(() => {
    const values = (mode === 'listings' && listingModeAvailable ? marketListings.map((item) => item.priceMad) : marketZones.map((zone) => zone.medianMadSqm)).filter(Boolean);
    if (!values.length) return [];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const bins = Array.from({ length: 12 }, () => 0);
    values.forEach((value) => {
      const idx = Math.min(11, Math.floor(((value - min) / Math.max(1, max - min)) * 12));
      bins[idx] += 1;
    });
    const peak = Math.max(...bins, 1);
    return bins.map((count) => count / peak);
  }, [mode, listingModeAvailable, marketListings, marketZones]);

  const suggestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 1) return [];
    const zoneHits = zones
      .filter((zone) => `${tLocal(zone.name, locale)} ${tLocal(zone.cityName, locale)}`.toLowerCase().includes(needle))
      .slice(0, 6)
      .map((zone) => ({ id: zone.id, label: tLocal(zone.name, locale), hint: zonePlace(zone, locale), kind: 'zone' as const }));
    const listingHits = listings
      .filter((listing) => tLocal(listing.title, locale).toLowerCase().includes(needle))
      .slice(0, 4)
      .map((listing) => ({ id: listing.slug, label: tLocal(listing.title, locale), hint: listing.city, kind: 'listing' as const }));
    return [...zoneHits, ...listingHits];
  }, [query, zones, listings, locale]);

  const syncUrl = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('hub', hub);
    url.searchParams.set('a', zoneA);
    url.searchParams.set('b', zoneB);
    url.searchParams.set('budget', String(budgetMad));
    if (place !== 'all') url.searchParams.set('region', place);
    else url.searchParams.delete('region');
    if (selectedZoneId) url.searchParams.set('zone', selectedZoneId);
    url.searchParams.set('intent', intent);
    if (asset !== 'all') url.searchParams.set('type', asset);
    else url.searchParams.delete('type');
    url.searchParams.set('currency', unit);
    window.history.replaceState(null, '', url.toString());
  }, [hub, zoneA, zoneB, budgetMad, place, selectedZoneId, intent, asset, unit]);

  useEffect(() => {
    const timer = window.setTimeout(syncUrl, 180);
    return () => window.clearTimeout(timer);
  }, [syncUrl]);

  const flyZone = useCallback((zone: MapZone) => {
    setFlyTo({ lng: zone.lng, lat: zone.lat, zoom: 16.2 });
    setCameraNonce((n) => n + 1);
  }, []);

  const onSelectZone = useCallback(
    (id: string) => {
      const zone = zoneById[canonicalZoneId(id)];
      if (!zone) return;
      setSelectedZoneId(zone.id);
      setSelectedListing(null);
      if (hub !== 'compare' && zone.market !== market) setHub(zone.market);
      flyZone(zone);
      window.requestAnimationFrame(() => {
        document.getElementById(`atlas-card-${zone.id}`)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    },
    [zoneById, hub, market, flyZone]
  );

  const onSelectListing = useCallback(
    (slug: string) => {
      const listing = listings.find((item) => item.slug === slug);
      if (!listing) return;
      setSelectedListing(slug);
      setFlyTo({ lng: listing.lng, lat: listing.lat, zoom: 15 });
      setCameraNonce((n) => n + 1);
    },
    [listings]
  );

  const switchHub = (next: HubId) => {
    if (hub === 'MA' || hub === 'AE') cameras.current[hub] = { place };
    setHub(next);
    const restored = next === 'MA' || next === 'AE' ? cameras.current[next]?.place : undefined;
    setPlace(restored ?? (next === 'AE' ? 'dubai' : 'casablanca'));
    setSelectedZoneId('');
    setSelectedListing(null);
    setFlyTo(null);
    setCameraNonce((n) => n + 1);
    setPolygon(null);
    setIso(null);
    if (next === 'compare') {
      window.setTimeout(() => document.getElementById('comparateur')?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  async function requestIso(lat: number, lng: number) {
    setIsoError(null);
    try {
      const response = await fetch(`/api/map/isochrone?lat=${lat}&lng=${lng}&minutes=${isoMinutes}&mode=${isoMode}`);
      if (!response.ok) throw new Error('iso');
      setIso((await response.json()) as GeoJSON.FeatureCollection);
    } catch {
      setIso(null);
      setIsoError(atlas.isoUnavailable);
    }
  }

  function saveSearch() {
    const next = [
      { id: String(Date.now()), label: query || place || hub, hub, place, query },
      ...saved
    ].slice(0, 8);
    setSaved(next);
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(next));
  }

  const emptyEmirate = hub === 'AE' && place !== 'all' && !uaeZones.length;
  const budgetFitIds = useMemo(() => {
    if (!budgetLens) return null;
    return zones
      .filter((zone) => {
        if (hub !== 'compare' && zone.market !== market) return false;
        const surface = budgetMad / (1 + zone.feeRate) / zone.medianMadSqm;
        return surface >= Math.max(areaMin || 60, 40);
      })
      .map((zone) => zone.id);
  }, [budgetLens, zones, hub, market, budgetMad, areaMin]);

  const tourStops = TOUR_STOPS.filter((stop) => hub === 'compare' || stop.market === market);
  const activeTour = tourIndex == null ? null : tourStops[tourIndex] ?? null;

  useEffect(() => {
    if (!activeTour) return;
    setHub(activeTour.market);
    setPlace(activeTour.place);
    setSelectedZoneId(activeTour.id);
    setFlyTo({ lng: activeTour.lng, lat: activeTour.lat, zoom: activeTour.zoom });
    setCameraNonce((n) => n + 1);
  }, [activeTour]);

  const lifestyle = useMemo(() => {
    if (!selectedZone) return [];
    return poisForView(selectedZone.market, selectedZone.city)
      .map((poi) => ({ poi, km: haversineKm(selectedZone, poi) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 4);
  }, [selectedZone]);

  const battleA = zoneById[zoneA] ?? null;
  const battleB = zoneById[zoneB] ?? null;

  const mapProps = {
    locale,
    unit,
    rates,
    selectedZoneId,
    selectedListingSlug: selectedListing,
    hoveredId,
    view3d,
    satellite,
    heat,
    showPois,
    showZones: mode === 'zones' || !listingModeAvailable,
    showListings: mode === 'listings' && listingModeAvailable,
    drawMode,
    polygon,
    isochrone: iso,
    cameraNonce,
    flyTo,
    lightMood,
    showColumns,
    budgetFitIds,
    onSelectZone,
    onSelectListing,
    onHover: setHoveredId,
    onViewportIds: setViewport,
    onPolygon: (ring: [number, number][] | null) => {
      setPolygon(ring);
      setDrawMode(false);
    },
    onMapClick: (lngLat: { lng: number; lat: number }) => {
      if (commuteArmed) void requestIso(lngLat.lat, lngLat.lng);
    }
  };

  function renderMap(target: MarketId, targetZones: MapZone[], targetListings: AtlasListing[]) {
    if (!webgl) {
      return (
        <AtlasFallback
          market={target}
          zones={targetZones}
          locale={locale}
          unit={unit}
          rates={rates}
          copy={atlas}
          selectedId={selectedZoneId}
          onSelect={onSelectZone}
        />
      );
    }
    return (
      <AtlasMap
        key={target}
        {...mapProps}
        market={target}
        place={hub === 'compare' ? (target === 'AE' ? 'dubai' : 'casablanca') : place}
        zones={targetZones}
        listings={targetListings.filter((item) => item.market === target)}
        pois={poisForView(target, hub === 'compare' ? 'all' : place)}
        onPlaceRequest={setPlace}
      />
    );
  }

  const cards = mode === 'listings' && listingModeAvailable ? marketListings : marketZones;

  return (
    <div className="tivela-atlas bg-[#eef1f5] text-[#111114]" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
    <div className="relative h-[calc(100dvh-12rem)] overflow-hidden md:h-[calc(100dvh-7rem)]">
      <h1 className="sr-only">{atlas.morocco} · {atlas.uae}</h1>
      <div className="absolute inset-0">
        {hub === 'compare' ? (
          <div className="grid h-full grid-cols-1 md:grid-cols-2">
            <div className="relative min-h-[46vh] border-b border-white/40 md:border-b-0 md:border-e">
              {renderMap('MA', moroccoZones, listings)}
            </div>
            <div className="relative min-h-[46vh]">
              {renderMap('AE', uaeZones, listings)}
            </div>
          </div>
        ) : (
          renderMap(market, market === 'MA' ? moroccoZones : uaeZones, marketListings)
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="pointer-events-auto absolute start-3 top-3 flex items-center gap-2">
          <div className="tivela-atlas-glass flex rounded-full p-1">
            {(['MA', 'AE', 'compare'] as HubId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => switchHub(id)}
                className={`min-h-10 rounded-full px-3 text-xs font-semibold ${hub === id ? 'bg-[#111114] text-white' : 'text-[#111114]'}`}
              >
                {id === 'MA' ? atlas.morocco : id === 'AE' ? atlas.uae : atlas.compare}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="tivela-atlas-glass min-h-10 rounded-full px-3 text-xs font-semibold"
            onClick={() => {
              setPlace('all');
              setFlyTo(null);
              setCameraNonce((n) => n + 1);
            }}
          >
            {atlas.allPlaces}
          </button>
        </div>

        <aside className="tivela-atlas-glass pointer-events-auto absolute start-3 top-[4.25rem] hidden max-h-[calc(100%-15.5rem)] w-[248px] overflow-auto rounded-[24px] p-3 tivela-atlas-scroll md:block">
          <FilterRail
            atlas={atlas}
            intent={intent}
            setIntent={setIntent}
            asset={asset}
            setAsset={setAsset}
            beds={beds}
            setBeds={setBeds}
            areaMin={areaMin}
            setAreaMin={setAreaMin}
            areaMax={areaMax}
            setAreaMax={setAreaMax}
            floors={floors}
            setFloors={setFloors}
            histogram={histogram}
            listingModeAvailable={listingModeAvailable}
            mode={mode}
            setMode={setMode}
            sort={sort}
            setSort={setSort}
            onReset={() => {
              setAsset('all');
              setBeds(0);
              setAreaMin(0);
              setAreaMax(0);
              setFloors(0);
              setQuery('');
              setPolygon(null);
            }}
            onSave={saveSearch}
          />
        </aside>

        <div className="pointer-events-auto absolute end-3 top-3 flex w-[min(100%-1.5rem,320px)] flex-col items-end gap-2 max-md:top-[3.6rem] max-md:w-[calc(100%-1.5rem)]">
          <div className="tivela-atlas-glass w-full rounded-full p-1">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={atlas.searchPlaceholder}
              className="h-10 w-full rounded-full bg-transparent px-4 text-sm outline-none"
              aria-label={atlas.searchPlaceholder}
            />
            {suggestions.length ? (
              <ul className="mt-1 max-h-48 overflow-auto rounded-[18px] bg-white/90 p-1 text-sm">
                {suggestions.map((hit) => (
                  <li key={`${hit.kind}-${hit.id}`}>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-start hover:bg-[#eef1f5]"
                      onClick={() => {
                        setQuery(hit.label);
                        if (hit.kind === 'zone') onSelectZone(hit.id);
                        else onSelectListing(hit.id);
                      }}
                    >
                      <span>{hit.label}</span>
                      <span className="text-xs text-[#5c6370]">{hit.hint}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="flex gap-1.5">
            <ToolChip active={!view3d} onClick={() => setView3d(false)} label={atlas.view2d} />
            <ToolChip active={view3d} onClick={() => setView3d(true)} label={atlas.view3d} />
            <ToolChip active={layersOpen} onClick={() => setLayersOpen((v) => !v)} label={atlas.filters} />
          </div>
          {layersOpen ? (
            <div className="tivela-atlas-glass w-52 rounded-[20px] p-2">
              <ToolChip active={!satellite} onClick={() => setSatellite(false)} label={atlas.plan} />
              <ToolChip active={satellite} onClick={() => setSatellite(true)} label={atlas.satellite} />
              <ToolChip active={heat === 'price'} onClick={() => setHeat(heat === 'price' ? 'off' : 'price')} label={atlas.heatPrice} />
              <ToolChip active={heat === 'yield'} onClick={() => setHeat('yield')} label={atlas.heatYield} />
              <ToolChip active={heat === 'yoy'} onClick={() => setHeat('yoy')} label={atlas.heatTrend} />
              <ToolChip active={showPois} onClick={() => setShowPois((v) => !v)} label={atlas.pois} />
              <ToolChip active={drawMode} onClick={() => setDrawMode((v) => !v)} label={atlas.draw} />
              <ToolChip active={commuteArmed} onClick={() => setCommuteArmed((v) => !v)} label={atlas.commute} />
              <ToolChip active={searchArea} onClick={() => setSearchArea((v) => !v)} label={atlas.searchArea} />
              <ToolChip active={showColumns} onClick={() => setShowColumns((v) => !v)} label={atlas.columns} />
              <ToolChip active={budgetLens} onClick={() => setBudgetLens((v) => !v)} label={atlas.budgetLens} />
              {(['dawn', 'day', 'dusk', 'night'] as LightMood[]).map((mood) => (
                <ToolChip
                  key={mood}
                  active={lightMood === mood}
                  onClick={() => setLightMood(mood)}
                  label={mood === 'dawn' ? atlas.lightDawn : mood === 'day' ? atlas.lightDay : mood === 'dusk' ? atlas.lightDusk : atlas.lightNight}
                />
              ))}
            </div>
          ) : null}
        </div>

        {selectedZone && hub !== 'compare' ? (
          <div className="tivela-atlas-glass pointer-events-auto absolute end-3 top-[9.5rem] hidden w-[260px] rounded-[22px] p-3 md:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5c6370]">{zonePlace(selectedZone, locale)}</p>
            <p className="mt-1 font-semibold">{tLocal(selectedZone.name, locale)}</p>
            <p className="mt-2 text-lg font-semibold tabular-nums text-[#2f55ff]" dir="ltr">{formatUnitPrice(selectedZone.medianMadSqm, unit, locale, rates)}</p>
            <p className="mt-1 text-xs tabular-nums" dir="ltr">
              {formatUnitPrice(selectedZone.p25MadSqm, unit, locale, rates)} — {formatUnitPrice(selectedZone.p75MadSqm, unit, locale, rates)}
            </p>
            <p className="mt-2 text-xs text-[#3ccb7f]">{formatInt(selectedZone.netYield, locale, 1)}%</p>
            <p className="mt-2 text-xs tabular-nums text-[#5c6370]" dir="ltr">
              {formatInt(budgetMad / (1 + selectedZone.feeRate) / selectedZone.medianMadSqm, locale, 0)} m²
            </p>
            {lifestyle.length ? (
              <ul className="mt-2 space-y-1 text-[11px] text-[#5c6370]">
                {lifestyle.map(({ poi, km }) => (
                  <li key={poi.id}>
                    {tLocal(poi.name, locale)} · {formatInt(km, locale, 1)} km
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/marche/${selectedZone.city}/${selectedZone.id}`} className="inline-flex min-h-10 items-center rounded-full bg-[#111114] px-3 text-xs font-semibold text-white">
                {atlas.openZone}
              </Link>
              <Link href={`/simulateur?zone=${selectedZone.id}&budget=${budgetMad}&currency=${unit}`} className="inline-flex min-h-10 items-center rounded-full bg-white px-3 text-xs font-semibold">
                {atlas.estimateCta}
              </Link>
              <button
                type="button"
                className="min-h-10 rounded-full bg-white px-3 text-xs font-semibold"
                onClick={() => setShortlist(toggleShortlist(selectedZone.id).shortlist)}
              >
                {atlas.shortlist}
                {shortlist.includes(selectedZone.id) ? ' ✓' : ''}
              </button>
            </div>
          </div>
        ) : null}

        {emptyEmirate ? (
          <div className="tivela-atlas-glass pointer-events-auto absolute start-1/2 top-24 w-[min(92%,360px)] -translate-x-1/2 rounded-[22px] p-4 text-sm">
            <Link href="/contact" className="inline-flex min-h-10 items-center font-semibold text-[#2f55ff]">{atlas.coverageRequest}</Link>
          </div>
        ) : null}

        <div className="pointer-events-auto absolute start-3 hidden w-[248px] md:block" style={{ bottom: '11.75rem' }}>
          <div className="tivela-atlas-glass rounded-[20px] p-3">
            <input
              type="range"
              min={1500000}
              max={30000000}
              step={100000}
              value={budgetMad}
              onChange={(event) => setBudgetMad(clampBudget(Number(event.target.value)))}
              className="mt-2 w-full accent-[#2f55ff]"
              aria-label={atlas.budgetLens}
            />
            <p className="mt-1 text-xs font-semibold tabular-nums" dir="ltr">{formatMoney(budgetMad, unit, locale, rates)}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <ToolChip active={tourIndex != null} onClick={() => setTourIndex(tourIndex == null ? 0 : null)} label={atlas.tour} />
              <ToolChip active={battleOpen} onClick={() => setBattleOpen((v) => !v)} label={atlas.battle} />
              <button
                type="button"
                className="min-h-10 rounded-full bg-white px-3 text-[11px] font-semibold"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    setShareCopied(true);
                    window.setTimeout(() => setShareCopied(false), 1600);
                  } catch {
                    window.prompt(atlas.shareMap, window.location.href);
                  }
                }}
              >
                {shareCopied ? atlas.copiedMap : atlas.shareMap}
              </button>
            </div>
          </div>
        </div>

        {tourIndex != null && activeTour ? (
          <div className="tivela-atlas-glass pointer-events-auto absolute start-1/2 top-16 w-[min(92%,420px)] -translate-x-1/2 rounded-[22px] p-3">
            <p className="font-semibold">{tLocal(activeTour.title, locale)}</p>
            <div className="mt-2 flex gap-2">
              <button type="button" className="min-h-10 rounded-full bg-white px-3 text-xs font-semibold" onClick={() => setTourIndex(Math.max(0, tourIndex - 1))}>{atlas.tourPrev}</button>
              <button type="button" className="min-h-10 rounded-full bg-[#111114] px-3 text-xs font-semibold text-white" onClick={() => setTourIndex(tourIndex + 1 >= tourStops.length ? null : tourIndex + 1)}>
                {tourIndex + 1 >= tourStops.length ? atlas.tourEnd : atlas.tourNext}
              </button>
            </div>
          </div>
        ) : null}

        {battleOpen && battleA && battleB ? (
          <div className="tivela-atlas-glass pointer-events-auto absolute end-3 bottom-40 w-[min(92%,280px)] rounded-[22px] p-3">
            <p className="text-sm font-semibold">{tLocal(battleA.name, locale)} · {tLocal(battleB.name, locale)}</p>
            <BattleRadar a={battleA} b={battleB} />
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
              <select className="rounded-xl bg-white px-2 py-2" value={zoneA} onChange={(event) => setZoneA(event.target.value)}>
                {zones.map((zone) => <option key={zone.id} value={zone.id}>{tLocal(zone.name, locale)}</option>)}
              </select>
              <select className="rounded-xl bg-white px-2 py-2" value={zoneB} onChange={(event) => setZoneB(event.target.value)}>
                {zones.map((zone) => <option key={`b-${zone.id}`} value={zone.id}>{tLocal(zone.name, locale)}</option>)}
              </select>
            </div>
          </div>
        ) : null}

        <div className="pointer-events-auto absolute inset-x-3 bottom-[9.5rem] md:hidden">
          <button
            type="button"
            className="tivela-atlas-glass min-h-11 rounded-full px-4 text-xs font-semibold"
            onClick={() => setMobilePanel((open) => !open)}
          >
            {atlas.filters}
          </button>
          {mobilePanel ? (
            <div className="tivela-atlas-glass mt-2 max-h-[42vh] overflow-auto rounded-[24px] p-3 tivela-atlas-scroll">
              <FilterRail
                atlas={atlas}
                intent={intent}
                setIntent={setIntent}
                asset={asset}
                setAsset={setAsset}
                beds={beds}
                setBeds={setBeds}
                areaMin={areaMin}
                setAreaMin={setAreaMin}
                areaMax={areaMax}
                setAreaMax={setAreaMax}
                floors={floors}
                setFloors={setFloors}
                histogram={histogram}
                listingModeAvailable={listingModeAvailable}
                mode={mode}
                setMode={setMode}
                sort={sort}
                setSort={setSort}
                onReset={() => setAsset('all')}
                onSave={saveSearch}
              />
              <input
                type="range"
                min={1500000}
                max={30000000}
                step={100000}
                value={budgetMad}
                onChange={(event) => setBudgetMad(clampBudget(Number(event.target.value)))}
                className="mt-3 w-full accent-[#2f55ff]"
                aria-label={atlas.budgetLens}
              />
              <div className="mt-2 flex flex-wrap gap-1">
                <ToolChip active={tourIndex != null} onClick={() => setTourIndex(tourIndex == null ? 0 : null)} label={atlas.tour} />
                <ToolChip active={battleOpen} onClick={() => setBattleOpen((v) => !v)} label={atlas.battle} />
              </div>
            </div>
          ) : null}
        </div>

        <div className="pointer-events-auto absolute inset-x-3 bottom-4">
          <div
            ref={carouselRef}
            className="tivela-atlas-scroll flex gap-3 overflow-x-auto pb-1"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') carouselRef.current?.scrollBy({ left: 240, behavior: 'smooth' });
              if (event.key === 'ArrowLeft') carouselRef.current?.scrollBy({ left: -240, behavior: 'smooth' });
            }}
          >
            {mode === 'listings' && listingModeAvailable
              ? marketListings.map((listing) => (
                  <ListingCard
                    key={listing.slug}
                    listing={listing}
                    locale={locale}
                    unit={unit}
                    rates={rates}
                    active={selectedListing === listing.slug || hoveredId === listing.slug}
                    onSelect={() => onSelectListing(listing.slug)}
                    onHover={setHoveredId}
                  />
                ))
              : marketZones.map((zone, index) => (
                  <ZoneCard
                    key={zone.id}
                    zone={zone}
                    photo={zoneThumb(zone.id, zone.market, index)}
                    locale={locale}
                    unit={unit}
                    rates={rates}
                    active={selectedZone?.id === zone.id || hoveredId === zone.id}
                    onSelect={() => onSelectZone(zone.id)}
                    onHover={setHoveredId}
                  />
                ))}
            {!cards.length ? <p className="rounded-full bg-white/80 px-4 py-3 text-sm text-[#5c6370]">{emptyEmirate ? atlas.emptyEmirate : atlas.emptyFilters}</p> : null}
          </div>
        </div>
      </div>

    </div>

      <InvestmentComparator
        locale={locale}
        unit={unit}
        zoneA={zoneA}
        zoneB={zoneB}
        budgetMad={budgetMad}
        onZoneA={setZoneA}
        onZoneB={setZoneB}
        onBudgetMad={(value) => setBudgetMad(clampBudget(value))}
      />
    </div>
  );
}

function BattleRadar({ a, b }: { a: MapZone; b: MapZone }) {
  const axes = [
    Math.min(a.medianMadSqm, b.medianMadSqm) / Math.max(a.medianMadSqm, b.medianMadSqm, 1),
    Math.min(a.netYield, b.netYield) / Math.max(a.netYield, b.netYield, 0.1),
    Math.min(Math.abs(a.yoy) + 1, Math.abs(b.yoy) + 1) / Math.max(Math.abs(a.yoy) + 1, Math.abs(b.yoy) + 1),
    Math.min(a.feeRate, b.feeRate) / Math.max(a.feeRate, b.feeRate, 0.001),
    Math.min(a.sampleCount ?? 1, b.sampleCount ?? 1) / Math.max(a.sampleCount ?? 1, b.sampleCount ?? 1)
  ];
  const point = (values: number[], scale: number) =>
    values
      .map((value, index) => {
        const angle = -Math.PI / 2 + (index / values.length) * Math.PI * 2;
        return `${80 + Math.cos(angle) * 58 * value * scale},${80 + Math.sin(angle) * 58 * value * scale}`;
      })
      .join(' ');
  const aVals = [1, a.netYield / Math.max(a.netYield, b.netYield, 0.1), 0.7, 1 - a.feeRate, Math.min(1, (a.sampleCount ?? 20) / 80)];
  const bVals = [b.medianMadSqm / Math.max(a.medianMadSqm, b.medianMadSqm, 1), b.netYield / Math.max(a.netYield, b.netYield, 0.1), 0.55, 1 - b.feeRate, Math.min(1, (b.sampleCount ?? 20) / 80)];
  void axes;
  return (
    <svg viewBox="0 0 160 160" className="mt-2 h-36 w-full" role="img" aria-label="Zone battle">
      <polygon points={point([1, 1, 1, 1, 1], 1)} fill="none" stroke="#d5dbe3" />
      <polygon points={point(aVals, 1)} fill="rgba(47,85,255,0.22)" stroke="#2f55ff" />
      <polygon points={point(bVals, 1)} fill="rgba(255,95,168,0.22)" stroke="#ff5fa8" />
    </svg>
  );
}

function ToolChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 rounded-full px-3 text-[11px] font-semibold ${active ? 'bg-[#111114] text-white' : 'bg-white/85 text-[#111114]'}`}
    >
      {label}
    </button>
  );
}

function ZoneCard({
  zone,
  photo,
  locale,
  unit,
  rates,
  active,
  onSelect,
  onHover
}: {
  zone: MapZone;
  photo: string;
  locale: CarteLocale;
  unit: PriceUnit;
  rates: ReturnType<typeof useCurrency>['rates'];
  active: boolean;
  onSelect: () => void;
  onHover: (id: string | null) => void;
}) {
  return (
    <button
      id={`atlas-card-${zone.id}`}
      type="button"
      onClick={onSelect}
      onMouseEnter={() => onHover(zone.id)}
      onMouseLeave={() => onHover(null)}
      className={`tivela-atlas-photo-card shrink-0 text-start ${active ? 'ring-2 ring-[#2f55ff]' : ''}`}
    >
      <Image src={photo} alt="" width={228} height={64} className="h-16 w-full object-cover" />
      <div className="p-3">
        <p className="font-semibold">{tLocal(zone.name, locale)}</p>
        <p className="mt-2 text-sm font-semibold tabular-nums text-[#2f55ff]" dir="ltr">
          {formatUnitPrice(zone.medianMadSqm, unit, locale, rates)}
        </p>
      </div>
    </button>
  );
}

function ListingCard({
  listing,
  locale,
  unit,
  rates,
  active,
  onSelect,
  onHover
}: {
  listing: AtlasListing;
  locale: CarteLocale;
  unit: PriceUnit;
  rates: ReturnType<typeof useCurrency>['rates'];
  active: boolean;
  onSelect: () => void;
  onHover: (id: string | null) => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => onHover(listing.slug)}
      onMouseLeave={() => onHover(null)}
      className={`min-w-[240px] overflow-hidden rounded-[20px] text-start ${active ? 'ring-2 ring-[#2f55ff]' : ''}`}
    >
      <Image src={listing.cover} alt="" width={240} height={112} className="h-28 w-full object-cover" />
      <div className="bg-white p-3">
        <p className="font-semibold">{tLocal(listing.title, locale)}</p>
        <p className="mt-1 text-sm tabular-nums" dir="ltr">
          {formatMoney(listing.priceMad, unit, locale, rates)}
        </p>
      </div>
    </button>
  );
}

function FilterRail({
  atlas,
  intent,
  setIntent,
  asset,
  setAsset,
  beds,
  setBeds,
  areaMin,
  setAreaMin,
  areaMax,
  setAreaMax,
  floors,
  setFloors,
  histogram,
  listingModeAvailable,
  mode,
  setMode,
  sort,
  setSort,
  onReset,
  onSave
}: {
  atlas: (typeof ATLAS_COPY)[CarteLocale];
  intent: Intent;
  setIntent: (value: Intent) => void;
  asset: AssetKind | 'all';
  setAsset: (value: AssetKind | 'all') => void;
  beds: number;
  setBeds: (value: number) => void;
  areaMin: number;
  setAreaMin: (value: number) => void;
  areaMax: number;
  setAreaMax: (value: number) => void;
  floors: number;
  setFloors: (value: number) => void;
  histogram: number[];
  listingModeAvailable: boolean;
  mode: Mode;
  setMode: (value: Mode) => void;
  sort: SortKey;
  setSort: (value: SortKey) => void;
  onReset: () => void;
  onSave: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {(['buy', 'rent', 'invest'] as Intent[]).map((id) => (
          <ToolChip key={id} active={intent === id} onClick={() => setIntent(id)} label={id === 'buy' ? atlas.intentBuy : id === 'rent' ? atlas.intentRent : atlas.intentInvest} />
        ))}
      </div>
      {listingModeAvailable ? (
        <div className="flex gap-1.5">
          <ToolChip active={mode === 'zones'} onClick={() => setMode('zones')} label={atlas.zonesMode} />
          <ToolChip active={mode === 'listings'} onClick={() => setMode('listings')} label={atlas.listingsMode} />
        </div>
      ) : null}
      <div>
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={atlas.types}>
          {(['appartement', 'villa', 'terrain'] as AssetKind[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setAsset(asset === id ? 'all' : id)}
              className={`tivela-atlas-icon-tile ${asset === id ? 'is-on' : ''}`}
            >
              <span aria-hidden>{id === 'villa' ? '⌂' : id === 'terrain' ? '▭' : '▦'}</span>
              {id === 'villa' ? atlas.villa : id === 'appartement' ? atlas.apartment : atlas.land}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(['price', 'yield', 'yoy'] as SortKey[]).map((id) => (
          <ToolChip key={id} active={sort === id} onClick={() => setSort(id)} label={id === 'price' ? atlas.heatPrice : id === 'yield' ? atlas.heatYield : atlas.heatTrend} />
        ))}
      </div>
      <div>
        <div className="tivela-atlas-hist" aria-label={atlas.histogram}>
          {histogram.map((value, index) => (
            <span key={index} className={value > 0.45 ? 'is-on' : ''} style={{ height: `${Math.max(8, value * 100)}%` }} />
          ))}
        </div>
      </div>
      <div>
        <div className="flex gap-1" role="group" aria-label={atlas.rooms}>
          {[0, 1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setBeds(value)}
              className={`min-h-11 flex-1 rounded-full text-xs font-semibold ${beds === value ? 'bg-[#111114] text-white' : 'bg-white/80'}`}
            >
              {value === 0 ? atlas.any : value === 5 ? atlas.plus : value}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input type="number" value={areaMin || ''} onChange={(event) => setAreaMin(Number(event.target.value) || 0)} className="h-11 w-full rounded-xl bg-white/80 px-2" aria-label={`${atlas.area} ${atlas.from}`} placeholder={atlas.from} />
        <input type="number" value={areaMax || ''} onChange={(event) => setAreaMax(Number(event.target.value) || 0)} className="h-11 w-full rounded-xl bg-white/80 px-2" aria-label={`${atlas.area} ${atlas.to}`} placeholder={atlas.to} />
      </div>
      <input type="number" value={floors || ''} onChange={(event) => setFloors(Number(event.target.value) || 0)} className="h-11 w-full rounded-xl bg-white/80 px-2" aria-label={atlas.floors} placeholder={atlas.floors} />
      <div className="flex gap-2">
        <button type="button" onClick={onReset} className="min-h-11 flex-1 rounded-full bg-white text-xs font-semibold">
          {atlas.reset}
        </button>
        <button type="button" onClick={onSave} className="min-h-11 flex-1 rounded-full bg-[#111114] text-xs font-semibold text-white">
          {atlas.saveSearch}
        </button>
      </div>
    </div>
  );
}
