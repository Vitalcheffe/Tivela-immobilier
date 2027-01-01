'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl, type FilterSpecification, type GeoJSONSource } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './atlas.css';
import {
  boundsFromPoints,
  marketBounds,
  marketMaxBounds,
  placeCamera,
  prefersReducedMotion,
  type Locale,
  type MarketId
} from './atlas-geo';
import { loadQuietPlanStyle, silenceShieldLayers } from './maplibre-quiet';
import type { ZoneMedian } from '@/lib/data';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const SATELLITE_STYLE = {
  version: 8 as const,
  sources: {
    esri: {
      type: 'raster' as const,
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      attribution: 'Tiles © Esri'
    }
  },
  layers: [{ id: 'esri', type: 'raster' as const, source: 'esri' }]
};

const HIDDEN_SAHARA = [
  'western sahara',
  'w. sahara',
  'sahara occidental',
  'sahara occidental.',
  'الصحراء الغربية',
  'الصحراء الغربيه'
];

export type HeatMetric = 'price' | 'yield' | 'area';

export interface AtlasMarkerValue {
  slug: string;
  label: string;
  value: number;
  dim?: boolean;
}

function firstLabelLayer(map: MapLibreMap): string | undefined {
  const layers = map.getStyle()?.layers ?? [];
  return layers.find((layer) => layer.type === 'symbol' && layer.layout && 'text-field' in (layer.layout ?? {}))?.id;
}

const saharaFiltered = new WeakSet<MapLibreMap>();

function isPlaceNameLayer(layer: { id: string; type?: string; layout?: Record<string, unknown> }): boolean {
  if (layer.type !== 'symbol') return false;
  if (/shield|housenumber|road[_-]|highway-name|waterway|water_name/i.test(layer.id)) return false;
  const field = layer.layout?.['text-field'];
  if (field == null) return false;
  return /name/.test(JSON.stringify(field));
}

function hideSaharaLabels(map: MapLibreMap) {
  if (saharaFiltered.has(map)) return;
  const layers = map.getStyle()?.layers ?? [];
  for (const layer of layers) {
    if (!isPlaceNameLayer(layer)) continue;
    const current = map.getFilter(layer.id);
    const hide = [
      '!',
      [
        'in',
        [
          'downcase',
          ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name'], '']
        ],
        ['literal', HIDDEN_SAHARA]
      ]
    ] as FilterSpecification;
    try {
      map.setFilter(layer.id, current ? (['all', current, hide] as FilterSpecification) : hide);
    } catch {
      /* Some symbol layers reject extra filters. */
    }
  }
  saharaFiltered.add(map);
}

function quietBasemap(map: MapLibreMap, market: MarketId) {
  if (map.getLayer('boundary_disputed')) {
    map.setLayoutProperty('boundary_disputed', 'visibility', 'none');
  }
  if (market === 'MA' && map.getLayer('boundary_2')) {
    map.setLayoutProperty('boundary_2', 'visibility', 'none');
  }
  hideSaharaLabels(map);
  silenceShieldLayers(map);
  const hide = [
    'highway-name-path',
    'highway-name-minor',
    'highway-name-major',
    'label_other'
  ];
  for (const id of hide) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none');
  }
  if (map.getLayer('water')) {
    map.setPaintProperty('water', 'fill-color', '#9ec9e4');
  }
  if (map.getLayer('park')) {
    map.setPaintProperty('park', 'fill-color', '#b7dcb8');
    map.setPaintProperty('park', 'fill-opacity', 0.95);
  }
  if (map.getLayer('landcover_wood')) {
    map.setPaintProperty('landcover_wood', 'fill-color', '#b3d4b6');
  }
  if (map.getLayer('landuse_residential')) {
    map.setPaintProperty('landuse_residential', 'fill-color', '#eceae4');
  }
}

function ensureBuildings(map: MapLibreMap, visible: boolean) {
  if (!map.getSource('openmaptiles')) return;
  if (!map.getLayer('tivela-buildings-3d')) {
    map.addLayer(
      {
        id: 'tivela-buildings-3d',
        type: 'fill-extrusion',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 11.4,
        filter: ['!=', ['get', 'hide_3d'], true],
        paint: {
          'fill-extrusion-color': [
            'interpolate',
            ['linear'],
            ['coalesce', ['get', 'render_height'], 10],
            0,
            '#f4f6fb',
            28,
            '#e7eef8',
            90,
            '#d5e0f2',
            200,
            '#c3d2ea'
          ],
          'fill-extrusion-height': [
            'interpolate',
            ['linear'],
            ['zoom'],
            11.4,
            0,
            14.4,
            ['coalesce', ['get', 'render_height'], 9]
          ],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.9,
          'fill-extrusion-vertical-gradient': true
        }
      },
      firstLabelLayer(map)
    );
  }
  map.setLayoutProperty('tivela-buildings-3d', 'visibility', visible ? 'visible' : 'none');
}

function applyDaylight(map: MapLibreMap) {
  try {
    map.setSky({
      'sky-color': '#9ec7ea',
      'horizon-color': '#eef4f8',
      'fog-color': '#e8eef3',
      'sky-horizon-blend': 0.6,
      'horizon-fog-blend': 0.5,
      'fog-ground-blend': 0.2
    });
    map.setLight({ anchor: 'viewport', color: '#ffffff', intensity: 0.42, position: [1.15, 210, 32] });
  } catch {
    /* Style may not support sky yet. */
  }
}

async function addTerritoryMask(map: MapLibreMap, market: MarketId) {
  const maskUrl = market === 'AE' ? '/geo/uae-mask.json' : '/geo/morocco-mask.json';
  const mask = await fetch(maskUrl).then((r) => r.json());
  if (!map.getSource('tivela-mask')) {
    map.addSource('tivela-mask', { type: 'geojson', data: mask });
    map.addLayer(
      {
        id: 'tivela-mask',
        type: 'fill',
        source: 'tivela-mask',
        paint: { 'fill-color': '#e7edf1', 'fill-opacity': 0.9 }
      },
      firstLabelLayer(map)
    );
  } else {
    (map.getSource('tivela-mask') as GeoJSONSource).setData(mask);
  }
  const landUrl = market === 'AE' ? '/geo/uae.json' : '/geo/morocco.json';
  const land = await fetch(landUrl).then((r) => r.json());
  if (!map.getSource('tivela-land')) {
    map.addSource('tivela-land', { type: 'geojson', data: land });
    map.addLayer(
      {
        id: 'tivela-land-line',
        type: 'line',
        source: 'tivela-land',
        paint: { 'line-color': '#7f93a6', 'line-width': 1.6, 'line-opacity': 0.85 }
      },
      firstLabelLayer(map)
    );
  } else {
    (map.getSource('tivela-land') as GeoJSONSource).setData(land);
  }
  if (market === 'MA') {
    const cover = await fetch('/geo/morocco-internal-cover.json').then((r) => r.json());
    if (!map.getSource('tivela-cover')) {
      map.addSource('tivela-cover', { type: 'geojson', data: cover });
      map.addLayer({
        id: 'tivela-cover',
        type: 'line',
        source: 'tivela-cover',
        paint: { 'line-color': '#e7ece8', 'line-width': 5, 'line-opacity': 0.95 }
      });
    }
  } else if (map.getLayer('tivela-cover')) {
    map.setLayoutProperty('tivela-cover', 'visibility', 'none');
  }
}

function colorFor(t: number, metric: HeatMetric): string {
  if (metric === 'yield') {
    const g = Math.round(120 + t * 70);
    return `rgb(15, ${g}, 90)`;
  }
  if (metric === 'area') {
    return `rgb(${Math.round(29 + t * 20)}, ${Math.round(111 + t * 40)}, ${Math.round(216 - t * 20)})`;
  }
  return `rgb(${Math.round(40 + t * 20)}, ${Math.round(80 + t * 20)}, ${Math.round(220 - t * 30)})`;
}

function haloCollection(zones: ZoneMedian[], values: Record<string, number>, metric: HeatMetric, selectedId: string) {
  const nums = zones.map((zone) => values[zone.slug] ?? 0);
  const min = Math.min(...nums, 0);
  const max = Math.max(...nums, 1);
  return {
    type: 'FeatureCollection' as const,
    features: zones.map((zone) => {
      const value = values[zone.slug] ?? 0;
      const t = max === min ? 0.5 : (value - min) / (max - min);
      return {
        type: 'Feature' as const,
        properties: {
          slug: zone.slug,
          color: colorFor(t, metric),
          selected: zone.slug === selectedId ? 1 : 0
        },
        geometry: { type: 'Point' as const, coordinates: [zone.lng, zone.lat] }
      };
    })
  };
}

function pillElement(label: string, name: string, metric: HeatMetric, active: boolean, dim: boolean, cluster: boolean): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `tivela-atlas-pill${metric === 'yield' ? ' is-yield' : ''}${metric === 'area' ? ' is-area' : ''}${active ? ' is-active' : ''}${dim ? ' is-dim' : ''}${cluster ? ' is-cluster' : ''}`;
  if (cluster || !name) {
    button.textContent = label;
  } else {
    const title = document.createElement('span');
    title.className = 'tivela-atlas-pill-name';
    title.textContent = name;
    const value = document.createElement('span');
    value.textContent = label;
    button.append(title, value);
  }
  return button;
}

type MapPadding = { top: number; bottom: number; left: number; right: number };

function defaultPadding(): MapPadding {
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return { top: 118, bottom: 168, left: 18, right: 18 };
  }
  return { top: 156, bottom: 156, left: 292, right: 292 };
}

function collide(map: MapLibreMap, markers: { marker: Marker; priority: number; pinned?: boolean }[]) {
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  const ranked = [...markers].sort((a, b) => b.priority - a.priority);
  for (const item of ranked) {
    const el = item.marker.getElement();
    el.style.visibility = 'visible';
    el.style.pointerEvents = 'auto';
  }
  for (const item of ranked) {
    const el = item.marker.getElement();
    const rect = el.getBoundingClientRect();
    const w = rect.width || el.offsetWidth || 68;
    const h = rect.height || el.offsetHeight || 28;
    const point = map.project(item.marker.getLngLat());
    const box = { x: point.x - w / 2, y: point.y - h / 2, w, h };
    const hit = placed.some(
      (other) => box.x < other.x + other.w + 8 && box.x + box.w + 8 > other.x && box.y < other.y + other.h + 8 && box.y + box.h + 8 > other.y
    );
    // Seule la pastille de la zone sélectionnée reste affichée même si elle chevauche.
    if (hit && !item.pinned) {
      el.style.visibility = 'hidden';
      el.style.pointerEvents = 'none';
    } else {
      placed.push(box);
    }
  }
}

export function AtlasMap({
  market,
  place,
  zones,
  metric,
  values,
  labels,
  names,
  selectedId,
  dimIds,
  satellite,
  pitch3d,
  locale,
  cameraNonce,
  flyTo,
  padding,
  onSelect,
  onPlaceRequest,
  onFail
}: {
  market: MarketId;
  place: string;
  zones: ZoneMedian[];
  metric: HeatMetric;
  values: Record<string, number>;
  labels: Record<string, string>;
  names: Record<string, string>;
  selectedId: string;
  dimIds: string[];
  satellite: boolean;
  pitch3d: boolean;
  locale: Locale;
  cameraNonce: number;
  flyTo: { lng: number; lat: number; zoom?: number } | null;
  padding?: MapPadding;
  onSelect: (slug: string) => void;
  onPlaceRequest?: (place: string) => void;
  onFail: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<{ marker: Marker; priority: number; pinned?: boolean }[]>([]);
  const readyRef = useRef(false);
  const selectRef = useRef(onSelect);
  const placeRef = useRef(onPlaceRequest);
  selectRef.current = onSelect;
  placeRef.current = onPlaceRequest;
  const stateRef = useRef({ zones, metric, values, labels, names, selectedId, dimIds, satellite, pitch3d, place, flyTo, padding });
  stateRef.current = { zones, metric, values, labels, names, selectedId, dimIds, satellite, pitch3d, place, flyTo, padding };

  const paintZones = (map: MapLibreMap) => {
    const { zones: nextZones, metric: nextMetric, values: nextValues, selectedId: nextSelected } = stateRef.current;
    const halos = haloCollection(nextZones, nextValues, nextMetric, nextSelected);
    const haloSource = map.getSource('tivela-halos') as GeoJSONSource | undefined;
    if (haloSource) haloSource.setData(halos);
    else {
      map.addSource('tivela-halos', { type: 'geojson', data: halos });
      map.addLayer({
        id: 'tivela-halos',
        type: 'circle',
        source: 'tivela-halos',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 12, 11, 22, 14, 34, 16, 42],
          'circle-color': ['get', 'color'],
          'circle-opacity': ['case', ['==', ['get', 'selected'], 1], 0.42, 0.28],
          'circle-blur': 0.72
        }
      });
      map.addLayer({
        id: 'tivela-halos-core',
        type: 'circle',
        source: 'tivela-halos',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 3.5, 12, 5, 16, 6.5],
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.95,
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#ffffff'
        }
      });
      map.on('click', 'tivela-halos', (event) => {
        const slug = event.features?.[0]?.properties?.slug;
        if (typeof slug === 'string') selectRef.current(slug);
      });
    }
  };

  const paintMarkers = (map: MapLibreMap) => {
    markersRef.current.forEach((item) => item.marker.remove());
    markersRef.current = [];
    const { zones: nextZones, metric: nextMetric, labels: nextLabels, names: nextNames, selectedId: nextSelected, values: nextValues, dimIds: nextDim } = stateRef.current;
    const dimSet = new Set(nextDim);
    const zoom = map.getZoom();
    const clustered = zoom < 8.6;
    if (clustered) {
      const groups = new Map<string, ZoneMedian[]>();
      nextZones.forEach((zone) => {
        const key = zone.country === 'AE' ? zone.emirate ?? zone.city : zone.city;
        groups.set(key, [...(groups.get(key) ?? []), zone]);
      });
      groups.forEach((group, key) => {
        const lat = group.reduce((sum, zone) => sum + zone.lat, 0) / group.length;
        const lng = group.reduce((sum, zone) => sum + zone.lng, 0) / group.length;
        const el = pillElement(String(group.length), '', nextMetric, group.some((zone) => zone.slug === nextSelected), false, true);
        el.title = key;
        el.addEventListener('click', (event) => {
          event.stopPropagation();
          placeRef.current?.(key);
          selectRef.current(group[0].slug);
        });
        const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([lng, lat]).addTo(map);
        markersRef.current.push({ marker, priority: group.some((zone) => zone.slug === nextSelected) ? 100 : group.length, pinned: group.some((zone) => zone.slug === nextSelected) });
      });
    } else {
      nextZones.forEach((zone) => {
        const active = zone.slug === nextSelected;
        const dim = dimSet.has(zone.slug);
        const el = pillElement(nextLabels[zone.slug] ?? '', nextNames[zone.slug] ?? zone.name[locale], nextMetric, active, dim, false);
        el.title = zone.name[locale];
        el.addEventListener('click', (event) => {
          event.stopPropagation();
          selectRef.current(zone.slug);
        });
        const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([zone.lng, zone.lat]).addTo(map);
        el.style.zIndex = active ? '6' : '2';
        markersRef.current.push({
          marker,
          priority: nextValues[zone.slug] ?? 0,
          pinned: active
        });
      });
    }
    window.requestAnimationFrame(() => collide(map, markersRef.current));
  };

  const flyCamera = (map: MapLibreMap) => {
    const { flyTo: target, place: nextPlace, pitch3d: next3d, zones: nextZones, padding: nextPadding } = stateRef.current;
    const duration = prefersReducedMotion() ? 0 : 1400;
    const pad = nextPadding ?? defaultPadding();
    const preset = placeCamera(nextPlace, market);
    if (target) {
      map.easeTo({
        center: [target.lng, target.lat],
        zoom: target.zoom ?? Math.max(map.getZoom(), 13.4),
        pitch: next3d ? 54 : 0,
        bearing: next3d ? -18 : 0,
        padding: pad,
        duration: prefersReducedMotion() ? 0 : 900,
        essential: true
      });
      return;
    }
    if (nextPlace === 'all') {
      map.fitBounds(marketBounds(market), {
        padding: pad,
        duration,
        pitch: 0,
        bearing: 0,
        maxZoom: market === 'MA' ? 4.95 : 7.2
      });
      return;
    }
    const cityBounds = boundsFromPoints(nextZones) ?? [
      [preset.center[0] - 0.04, preset.center[1] - 0.03],
      [preset.center[0] + 0.04, preset.center[1] + 0.03]
    ];
    map.fitBounds(cityBounds, {
      padding: pad,
      duration,
      pitch: next3d ? Math.min(preset.pitch, 52) : 0,
      bearing: next3d ? preset.bearing : 0,
      maxZoom: 13.8
    });
  };

  useEffect(() => {
    if (!ref.current) return;
    let cancelled = false;
    let map: MapLibreMap | null = null;
    let observer: ResizeObserver | null = null;
    const start = placeCamera(place, market);

    void (async () => {
      const style = satellite ? SATELLITE_STYLE : await loadQuietPlanStyle();
      if (cancelled || !ref.current) return;
      try {
        map = new MapLibreMap({
          container: ref.current,
          style,
          center: start.center,
          zoom: start.zoom,
          pitch: pitch3d ? start.pitch : 0,
          bearing: pitch3d ? start.bearing : 0,
          maxBounds: marketMaxBounds(market),
          minZoom: market === 'MA' ? 4.55 : 6.05,
          maxZoom: 18.4,
          maxPitch: 68,
          attributionControl: { compact: true },
          cooperativeGestures: false
        });
      } catch {
        onFail();
        return;
      }
      mapRef.current = map;
      readyRef.current = false;
      map.addControl(new NavigationControl({ visualizePitch: true, showCompass: true }), 'bottom-right');
      map.on('error', (event) => {
        const message = String(event.error?.message ?? '').toLowerCase();
        if (message.includes('webgl')) onFail();
      });

      const boot = async () => {
        if (!map) return;
        if (!satellite) {
          quietBasemap(map, market);
          ensureBuildings(map, pitch3d);
          applyDaylight(map);
        }
        await addTerritoryMask(map, market);
        paintZones(map);
        paintMarkers(map);
        map.resize();
        readyRef.current = true;
        flyCamera(map);
      };

      map.on('load', () => {
        void boot();
      });
      map.on('move', () => {
        if (readyRef.current && map) collide(map, markersRef.current);
      });
      map.on('moveend', () => {
        if (readyRef.current && map) collide(map, markersRef.current);
      });
      map.on('zoomend', () => {
        if (readyRef.current && map) paintMarkers(map);
      });
      map.on('idle', () => {
        if (!map) return;
        if (!satellite) quietBasemap(map, market);
        if (readyRef.current) collide(map, markersRef.current);
      });

      observer = new ResizeObserver(() => map?.resize());
      observer.observe(ref.current);
    })();

    return () => {
      cancelled = true;
      observer?.disconnect();
      markersRef.current.forEach((item) => item.marker.remove());
      markersRef.current = [];
      map?.remove();
      mapRef.current = null;
      readyRef.current = false;
    };
    // Recreate only when the hub or basemap family changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market, satellite]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    paintZones(map);
    paintMarkers(map);
  }, [zones, metric, values, labels, names, selectedId, dimIds]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    map.easeTo({ pitch: pitch3d && stateRef.current.place !== 'all' ? 52 : 0, bearing: pitch3d && stateRef.current.place !== 'all' ? -18 : 0, duration: prefersReducedMotion() ? 0 : 650 });
    if (!satellite) ensureBuildings(map, pitch3d);
  }, [pitch3d, satellite]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    flyCamera(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, cameraNonce, flyTo, market, padding]);

  return (
    <div className="tivela-atlas relative h-full w-full">
      <div ref={ref} className="h-full w-full" role="application" aria-label={market === 'MA' ? 'Morocco map' : 'United Arab Emirates map'} />
    </div>
  );
}
