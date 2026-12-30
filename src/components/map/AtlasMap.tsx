'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent
} from 'maplibre-gl';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');
import 'maplibre-gl/dist/maplibre-gl.css';
import './atlas.css';
import {
  ATLAS_POIS,
  emirateById,
  marketBounds,
  marketMaxBounds,
  type AtlasPoi,
  type LngLatBounds,
  type MarketId
} from './atlas-geo';
import type { AtlasListing } from './atlas-catalog';
import { listingPriceLabel } from './atlas-catalog';
import type { CarteLocale, MapZone, PriceUnit } from './zones';
import { convertMad, formatInt, heatColor, priceExtent, tLocal } from './zones';
import type { RateTable } from '@/lib/types';
import { LIGHT_PRESETS, type LightMood } from './atlas-mission';

const STYLE_PLAN = 'https://tiles.openfreemap.org/styles/positron';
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

export type HeatMetric = 'price' | 'yield' | 'yoy' | 'off';

export interface AtlasMapHandleCamera {
  lng: number;
  lat: number;
  zoom: number;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function quietBasemap(map: MapLibreMap) {
  const hide = [
    'highway-shield-non-us',
    'highway-shield-us-interstate',
    'road_shield_us',
    'highway-name-path',
    'highway-name-minor',
    'highway-name-major',
    'label_other'
  ];
  for (const id of hide) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none');
  }
  if (map.getLayer('park')) {
    map.setPaintProperty('park', 'fill-color', '#c5e4cb');
    map.setPaintProperty('park', 'fill-opacity', 0.95);
  }
  if (map.getLayer('landcover_wood')) {
    map.setPaintProperty('landcover_wood', 'fill-color', '#bdd9c2');
  }
}

function firstLabelLayer(map: MapLibreMap): string | undefined {
  const layers = map.getStyle()?.layers ?? [];
  return layers.find((layer) => layer.type === 'symbol' && layer.layout && 'text-field' in (layer.layout ?? {}))?.id;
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
        minzoom: 13,
        filter: ['!=', ['get', 'hide_3d'], true],
        paint: {
          'fill-extrusion-color': [
            'interpolate',
            ['linear'],
            ['coalesce', ['get', 'render_height'], 10],
            0,
            '#f7f8fb',
            28,
            '#eef2f8',
            80,
            '#e4ebf6',
            180,
            '#d5def0'
          ],
          'fill-extrusion-height': [
            'interpolate',
            ['linear'],
            ['zoom'],
            13,
            0,
            15.2,
            ['coalesce', ['get', 'render_height'], 8]
          ],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
          'fill-extrusion-opacity': 0.92,
          'fill-extrusion-vertical-gradient': true
        }
      },
      firstLabelLayer(map)
    );
  }
  map.setLayoutProperty('tivela-buildings-3d', 'visibility', visible ? 'visible' : 'none');
}

function ring(lng: number, lat: number, radiusDeg: number): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    points.push([lng + Math.cos(angle) * radiusDeg, lat + Math.sin(angle) * radiusDeg * 0.82]);
  }
  return points;
}

function columnCollection(zones: MapZone[], metric: HeatMetric) {
  const values = zones.map((zone) => (metric === 'yield' ? zone.netYield : metric === 'yoy' ? Math.max(zone.yoy, 0) : zone.medianMadSqm));
  const max = Math.max(...values, 1);
  return {
    type: 'FeatureCollection' as const,
    features: zones.map((zone, index) => {
      const value = values[index] ?? 0;
      const height = 28 + (value / max) * 220;
      return {
        type: 'Feature' as const,
        properties: {
          id: zone.id,
          height,
          color: metric === 'yield' ? '#3ccb7f' : metric === 'yoy' ? '#a78bfa' : '#2f55ff'
        },
        geometry: { type: 'Polygon' as const, coordinates: [ring(zone.lng, zone.lat, 0.0042)] }
      };
    })
  };
}

function applyMood(map: MapLibreMap, mood: LightMood) {
  const preset = LIGHT_PRESETS[mood];
  try {
    map.setSky(preset.sky);
    map.setLight(preset.light);
  } catch {
    /* Style may not be ready yet. */
  }
  if (map.getLayer('tivela-buildings-3d')) {
    map.setPaintProperty('tivela-buildings-3d', 'fill-extrusion-color', preset.building);
  }
}

function zoneFeatureCollection(zones: MapZone[], metric: HeatMetric) {
  const values = zones.map((zone) => (metric === 'yield' ? zone.netYield : metric === 'yoy' ? zone.yoy : zone.medianMadSqm));
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  return {
    type: 'FeatureCollection' as const,
    features: zones.map((zone) => {
      const value = metric === 'yield' ? zone.netYield : metric === 'yoy' ? zone.yoy : zone.medianMadSqm;
      return {
        type: 'Feature' as const,
        properties: {
          id: zone.id,
          color: heatColor(value, min, max),
          value
        },
        geometry: { type: 'Point' as const, coordinates: [zone.lng, zone.lat] }
      };
    })
  };
}

const MA_THUMBS = [
  '/media/editorial/morocco-riad.jpg',
  '/media/editorial/morocco-palmeraie.jpg',
  '/media/editorial/riad-pool.jpg',
  '/media/editorial/villa-pool-white.jpg',
  '/media/editorial/villa-terrace-white.jpg',
  '/media/editorial/villa-horizon.jpg',
  '/media/editorial/interior-living-white.jpg',
  '/media/editorial/penthouse-suite.jpg',
  '/media/editorial/villa-lumen.jpg',
  '/media/editorial/hero-villa.jpg',
  '/media/editorial/aerial-community.jpg',
  '/media/editorial/villa-classic.jpg',
  '/media/editorial/interior-lounge.jpg',
  '/media/editorial/house-porch.jpg',
  '/media/editorial/villa-forest.jpg',
  '/media/editorial/interior-sunlit.jpg'
];

const AE_THUMBS = [
  '/media/editorial/dubai-marina.jpg',
  '/media/editorial/dubai-palm.jpg',
  '/media/editorial/dubai-skyline.jpg',
  '/media/editorial/dubai-burj.jpg',
  '/media/editorial/dubai-aerial.jpg',
  '/media/editorial/dubai-burj-arab.jpg',
  '/media/editorial/penthouse-suite.jpg',
  '/media/editorial/interior-living-white.jpg'
];

export function zoneThumb(id: string, market: 'MA' | 'AE' = 'MA', slot = -1): string {
  const pool = market === 'AE' ? AE_THUMBS : MA_THUMBS;
  if (slot >= 0) return pool[slot % pool.length];
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 33 + id.charCodeAt(i)) >>> 0;
  return pool[hash % pool.length];
}

function pinElement(opts: {
  label: string;
  thumb?: string;
  zone?: boolean;
  active?: boolean;
}): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `tivela-atlas-pin${opts.zone ? ' is-zone' : ''}${opts.active ? ' is-active' : ''}`;
  button.innerHTML = `<span class="tivela-atlas-pin-card">${
    opts.thumb ? `<img src="${opts.thumb}" alt="" />` : ''
  }<span>${opts.label}</span></span><span class="tivela-atlas-pin-stem"></span>`;
  return button;
}

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function AtlasMap({
  market,
  place,
  zones,
  listings,
  pois,
  locale,
  unit,
  rates,
  selectedZoneId,
  selectedListingSlug,
  hoveredId,
  view3d,
  satellite,
  heat,
  showPois,
  showZones,
  showListings,
  drawMode,
  polygon,
  isochrone,
  cameraNonce,
  flyTo,
  lightMood = 'day',
  showColumns = false,
  budgetFitIds = null,
  onSelectZone,
  onSelectListing,
  onHover,
  onPlaceRequest,
  onViewportIds,
  onPolygon,
  onMapClick
}: {
  market: MarketId;
  place: string;
  zones: MapZone[];
  listings: AtlasListing[];
  pois: AtlasPoi[];
  locale: CarteLocale;
  unit: PriceUnit;
  rates: RateTable;
  selectedZoneId: string | null;
  selectedListingSlug: string | null;
  hoveredId: string | null;
  view3d: boolean;
  satellite: boolean;
  heat: HeatMetric;
  showPois: boolean;
  showZones: boolean;
  showListings: boolean;
  drawMode: boolean;
  polygon: [number, number][] | null;
  isochrone: GeoJSON.FeatureCollection | GeoJSON.Feature | null;
  cameraNonce: number;
  flyTo: AtlasMapHandleCamera | null;
  lightMood?: LightMood;
  showColumns?: boolean;
  budgetFitIds?: string[] | null;
  onSelectZone: (id: string) => void;
  onSelectListing: (slug: string) => void;
  onHover: (id: string | null) => void;
  onPlaceRequest?: (place: string) => void;
  onViewportIds?: (ids: { zones: string[]; listings: string[] }) => void;
  onPolygon?: (ring: [number, number][] | null) => void;
  onMapClick?: (lngLat: { lng: number; lat: number }) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const drawRef = useRef<[number, number][]>([]);
  const [ready, setReady] = useState(0);
  const [zoom, setZoom] = useState(16.1);
  const styleReady = useRef(false);
  const callbacks = useRef({ onSelectZone, onSelectListing, onHover, onPlaceRequest, onViewportIds, onPolygon, onMapClick });
  callbacks.current = { onSelectZone, onSelectListing, onHover, onPlaceRequest, onViewportIds, onPolygon, onMapClick };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setReady(0);
    styleReady.current = false;
    const start = market === 'MA' ? { center: [-7.641, 33.583] as [number, number], zoom: 16.15 } : { center: [55.274, 25.197] as [number, number], zoom: 16.05 };
    const map = new MapLibreMap({
      container: el,
      style: STYLE_PLAN,
      center: start.center,
      zoom: start.zoom,
      maxBounds: marketMaxBounds(market),
      minZoom: market === 'MA' ? 5.7 : 6.4,
      maxZoom: 18.5,
      pitch: view3d ? 56 : 0,
      bearing: view3d ? -22 : 0,
      maxPitch: 68,
      attributionControl: { compact: true },
      cooperativeGestures: false
    });
    map.addControl(new NavigationControl({ visualizePitch: true, showCompass: true }), 'bottom-right');
    mapRef.current = map;
    map.on('load', () => {
      ensureBuildings(map, view3d && !satellite);
      quietBasemap(map);
      map.on('idle', () => {
        if (!satellite) quietBasemap(map);
      });
      applyMood(map, 'day');
      setReady((n) => n + 1);
    });
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // Recreate when the market hub changes so maxBounds stay honest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!styleReady.current) {
      styleReady.current = true;
      return;
    }
    if (!map.isStyleLoaded()) return;
    const nextStyle = satellite ? SATELLITE_STYLE : STYLE_PLAN;
    map.setStyle(nextStyle);
    map.once('styledata', () => {
      if (!satellite) ensureBuildings(map, view3d);
      if (!satellite) quietBasemap(map);
      applyMood(map, lightMood);
      setReady((n) => n + 1);
    });
  }, [satellite, view3d, lightMood]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const duration = prefersReducedMotion() ? 0 : 1800;
    const fly = (lng: number, lat: number, zoom: number) => {
      const current = map.getCenter();
      const far = Math.hypot(current.lng - lng, current.lat - lat) > 0.18;
      if (!prefersReducedMotion() && far) {
        map.easeTo({
          zoom: Math.max(8.2, map.getZoom() - 2.4),
          pitch: view3d ? 28 : 0,
          duration: 520,
          essential: true
        });
        window.setTimeout(() => {
          map.flyTo({
            center: [lng, lat],
            zoom,
            pitch: view3d ? 56 : 0,
            bearing: view3d ? -22 : 0,
            duration,
            curve: 1.42,
            essential: true
          });
        }, 480);
        return;
      }
      map.flyTo({
        center: [lng, lat],
        zoom,
        pitch: view3d ? 56 : 0,
        bearing: view3d ? -22 : 0,
        duration,
        curve: 1.35,
        essential: true
      });
    };
    if (flyTo) {
      fly(flyTo.lng, flyTo.lat, flyTo.zoom);
      return;
    }
    if (place !== 'all') {
      const cityZones = zones.filter((zone) => zone.city === place || zone.emirate === place);
      const focus = cityZones[0];
      if (focus) {
        fly(focus.lng, focus.lat, 16.05);
        return;
      }
      const emirate = emirateById(place);
      if (emirate) {
        fly(emirate.center[0], emirate.center[1], 12.6);
        return;
      }
    }
    const nextBounds: LngLatBounds = marketBounds(market);
    map.fitBounds(nextBounds, {
      padding: 36,
      duration,
      pitch: view3d ? 28 : 0,
      bearing: view3d ? -12 : 0,
      maxZoom: market === 'MA' ? 6.1 : 7.2
    });
  }, [place, market, ready, cameraNonce, flyTo, view3d, zones]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !map.isStyleLoaded()) return;
    map.easeTo({
      pitch: view3d ? 52 : 0,
      bearing: view3d ? -18 : 0,
      duration: prefersReducedMotion() ? 0 : 700
    });
    if (!satellite) ensureBuildings(map, view3d);
  }, [view3d, ready, satellite]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !map.isStyleLoaded()) return;
    applyMood(map, lightMood);
  }, [lightMood, ready, satellite]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !map.isStyleLoaded()) return;

    const heatData = zoneFeatureCollection(zones, heat === 'off' ? 'price' : heat);
    const heatSource = map.getSource('tivela-heat') as GeoJSONSource | undefined;
    if (heatSource) heatSource.setData(heatData);
    else {
      map.addSource('tivela-heat', { type: 'geojson', data: heatData });
      map.addLayer({
        id: 'tivela-heat-halo',
        type: 'circle',
        source: 'tivela-heat',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 10, 12, 28, 16, 46],
          'circle-color': ['get', 'color'],
          'circle-opacity': heat === 'off' ? 0.18 : 0.34,
          'circle-blur': 0.55
        }
      });
    }
    if (map.getLayer('tivela-heat-halo')) {
      map.setPaintProperty('tivela-heat-halo', 'circle-opacity', heat === 'off' ? 0.18 : 0.34);
    }

    const columns = columnCollection(zones, heat === 'off' ? 'price' : heat);
    const columnSource = map.getSource('tivela-columns') as GeoJSONSource | undefined;
    if (columnSource) columnSource.setData(columns);
    else {
      map.addSource('tivela-columns', { type: 'geojson', data: columns });
      map.addLayer({
        id: 'tivela-columns',
        type: 'fill',
        source: 'tivela-columns',
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.22
        }
      });
      map.addLayer({
        id: 'tivela-columns-line',
        type: 'line',
        source: 'tivela-columns',
        paint: { 'line-color': ['get', 'color'], 'line-width': 1.5, 'line-opacity': 0.55 }
      });
    }
    if (map.getLayer('tivela-columns')) {
      map.setLayoutProperty('tivela-columns', 'visibility', showColumns ? 'visible' : 'none');
    }
    if (map.getLayer('tivela-columns-line')) {
      map.setLayoutProperty('tivela-columns-line', 'visibility', showColumns ? 'visible' : 'none');
    }

    const poly = polygon && polygon.length >= 3 ? polygon : null;
    const polyData = {
      type: 'FeatureCollection' as const,
      features: poly
        ? [
            {
              type: 'Feature' as const,
              properties: {},
              geometry: { type: 'Polygon' as const, coordinates: [[...poly, poly[0]]] }
            }
          ]
        : []
    };
    const polySource = map.getSource('tivela-draw') as GeoJSONSource | undefined;
    if (polySource) polySource.setData(polyData);
    else {
      map.addSource('tivela-draw', { type: 'geojson', data: polyData });
      map.addLayer({
        id: 'tivela-draw-fill',
        type: 'fill',
        source: 'tivela-draw',
        paint: { 'fill-color': '#2f55ff', 'fill-opacity': 0.14 }
      });
      map.addLayer({
        id: 'tivela-draw-line',
        type: 'line',
        source: 'tivela-draw',
        paint: { 'line-color': '#2f55ff', 'line-width': 2 }
      });
    }

    const isoData = isochrone ?? { type: 'FeatureCollection' as const, features: [] };
    const isoSource = map.getSource('tivela-iso') as GeoJSONSource | undefined;
    if (isoSource) isoSource.setData(isoData as GeoJSON.GeoJSON);
    else {
      map.addSource('tivela-iso', { type: 'geojson', data: isoData as GeoJSON.GeoJSON });
      map.addLayer({
        id: 'tivela-iso-fill',
        type: 'fill',
        source: 'tivela-iso',
        paint: { 'fill-color': '#ff5fa8', 'fill-opacity': 0.16 }
      });
      map.addLayer({
        id: 'tivela-iso-line',
        type: 'line',
        source: 'tivela-iso',
        paint: { 'line-color': '#ff5fa8', 'line-width': 2 }
      });
    }
  }, [zones, heat, polygon, isochrone, ready, showColumns]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];
    const extent = priceExtent(zones.length ? zones : []);
    const focus = hoveredId || selectedListingSlug || selectedZoneId;

    if (showZones) {
      const clustered = zoom < 11.2;
      if (clustered) {
        const groups = new Map<string, MapZone[]>();
        zones.forEach((zone) => {
          const key = zone.market === 'AE' ? zone.emirate ?? zone.city : zone.city;
          groups.set(key, [...(groups.get(key) ?? []), zone]);
        });
        groups.forEach((group, key) => {
          const lat = group.reduce((sum, zone) => sum + zone.lat, 0) / group.length;
          const lng = group.reduce((sum, zone) => sum + zone.lng, 0) / group.length;
          const el = pinElement({ label: String(group.length), zone: true, active: group.some((zone) => zone.id === focus) });
          el.title = key;
          el.addEventListener('click', (event) => {
            event.stopPropagation();
            callbacks.current.onPlaceRequest?.(key);
            callbacks.current.onSelectZone(group[0].id);
          });
          markersRef.current.push(new Marker({ element: el, anchor: 'bottom' }).setLngLat([lng, lat]).addTo(map));
        });
      } else {
        zones.forEach((zone) => {
          const active = focus === zone.id;
          const dim = Boolean(budgetFitIds && !budgetFitIds.includes(zone.id));
          const label = `${formatInt(Math.round(convertMad(zone.medianMadSqm, unit, rates)), locale)}`;
          const el = pinElement({ label, zone: true, active, thumb: zoneThumb(zone.id, zone.market) });
          if (dim) el.style.opacity = '0.28';
          el.title = tLocal(zone.name, locale);
          el.addEventListener('click', (event) => {
            event.stopPropagation();
            callbacks.current.onSelectZone(zone.id);
          });
          el.addEventListener('mouseenter', () => callbacks.current.onHover(zone.id));
          el.addEventListener('mouseleave', () => callbacks.current.onHover(null));
          markersRef.current.push(new Marker({ element: el, anchor: 'bottom' }).setLngLat([zone.lng, zone.lat]).addTo(map));
        });
      }
    }

    if (showListings) {
      listings.forEach((listing) => {
        const active = focus === listing.slug;
        const el = pinElement({
          label: listingPriceLabel(listing, locale, unit, rates),
          thumb: listing.cover,
          active
        });
        el.title = tLocal(listing.title, locale);
        el.addEventListener('click', (event) => {
          event.stopPropagation();
          callbacks.current.onSelectListing(listing.slug);
        });
        el.addEventListener('mouseenter', () => callbacks.current.onHover(listing.slug));
        el.addEventListener('mouseleave', () => callbacks.current.onHover(null));
        const marker = new Marker({ element: el, anchor: 'bottom' }).setLngLat([listing.lng, listing.lat]).addTo(map);
        markersRef.current.push(marker);
      });
    }

    if (showPois && zoom >= 12.4) {
      pois.forEach((poi) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'tivela-atlas-poi';
        el.title = tLocal(poi.name, locale);
        el.textContent = poi.kind === 'airport' ? '✈' : poi.kind === 'mall' ? '▣' : poi.kind === 'beach' ? '≈' : '●';
        el.addEventListener('click', (event) => {
          event.stopPropagation();
          callbacks.current.onMapClick?.({ lng: poi.lng, lat: poi.lat });
        });
        markersRef.current.push(new Marker({ element: el, anchor: 'center' }).setLngLat([poi.lng, poi.lat]).addTo(map));
      });
    }

    void extent;
  }, [
    zones,
    listings,
    pois,
    showZones,
    showListings,
    showPois,
    hoveredId,
    selectedZoneId,
    selectedListingSlug,
    locale,
    unit,
    rates,
    ready,
    zoom,
    budgetFitIds
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    const report = () => {
      const bounds = map.getBounds();
      callbacks.current.onViewportIds?.({
        zones: zones.filter((zone) => bounds.contains([zone.lng, zone.lat])).map((zone) => zone.id),
        listings: listings.filter((listing) => bounds.contains([listing.lng, listing.lat])).map((listing) => listing.slug)
      });
    };

    const onClick = (event: MapLayerMouseEvent) => {
      if (drawMode) {
        drawRef.current = [...drawRef.current, [event.lngLat.lng, event.lngLat.lat]];
        if (drawRef.current.length >= 3) callbacks.current.onPolygon?.(drawRef.current);
        return;
      }
      callbacks.current.onMapClick?.({ lng: event.lngLat.lng, lat: event.lngLat.lat });
    };

    const onDbl = (event: MapLayerMouseEvent) => {
      if (!drawMode) return;
      event.preventDefault();
      if (drawRef.current.length >= 3) callbacks.current.onPolygon?.(drawRef.current);
      drawRef.current = [];
    };

    const onZoom = () => setZoom(map.getZoom());
    map.on('zoomend', onZoom);
    map.on('moveend', report);
    map.on('click', onClick);
    map.on('dblclick', onDbl);
    setZoom(map.getZoom());
    report();
    return () => {
      map.off('zoomend', onZoom);
      map.off('moveend', report);
      map.off('click', onClick);
      map.off('dblclick', onDbl);
    };
  }, [ready, zones, listings, drawMode]);

  useEffect(() => {
    if (!drawMode) drawRef.current = [];
  }, [drawMode]);

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="application"
        aria-label={market === 'MA' ? 'Morocco map' : 'United Arab Emirates map'}
      />
      <div className="pointer-events-none absolute inset-0" style={{ background: LIGHT_PRESETS[lightMood].overlay }} />
    </div>
  );
}

export function poisForView(market: MarketId, place: string): AtlasPoi[] {
  return ATLAS_POIS.filter((poi) => poi.market === market && (place === 'all' || poi.place === place));
}
