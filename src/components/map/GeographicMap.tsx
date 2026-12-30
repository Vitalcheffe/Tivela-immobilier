'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './carte-map.css';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { CarteCopy } from './copy';
import {
  HUB_MAX_BOUNDS,
  PLACE_BOUNDS,
  boundsForView,
  convertMad,
  formatInt,
  tLocal,
  type CarteLocale,
  type MapLayerId,
  type MapZone,
  type MarketId,
  type PriceUnit
} from './zones';

const CARTO_PLAN_TILES = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const ESRI_LIGHT_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_LIGHT_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const SATELLITE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const CARTO_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';
const ESRI_LIGHT_ATTR = 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, FAO, NOAA, USGS';
const SATELLITE_ATTR = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community';

const CLUSTER_ZOOM = 10;

function cartoKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_CARTO_API_KEY;
  return key && key.trim() ? key.trim() : undefined;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function pillLabel(madSqm: number, unit: PriceUnit, locale: CarteLocale, rates: ReturnType<typeof useCurrency>['rates']): string {
  const converted = convertMad(madSqm, unit, rates);
  return `${formatInt(Math.round(converted), locale)} ${unit}/m²`;
}

function pillHtml(label: string, active: boolean, cluster = false): string {
  return `<div class="tivela-price-pill${active ? ' is-active' : ''}${cluster ? ' is-cluster' : ''}">${escapeHtml(label)}</div>`;
}

function planLayers(): L.Layer[] {
  const key = cartoKey();
  if (key) {
    return [
      L.tileLayer(`${CARTO_PLAN_TILES}?key=${encodeURIComponent(key)}`, {
        attribution: CARTO_ATTR,
        subdomains: 'abcd',
        maxZoom: 20,
        detectRetina: true
      })
    ];
  }
  return [
    L.tileLayer(ESRI_LIGHT_BASE, { attribution: ESRI_LIGHT_ATTR, maxZoom: 18, maxNativeZoom: 16 }),
    L.tileLayer(ESRI_LIGHT_REF, { attribution: ESRI_LIGHT_ATTR, maxZoom: 18, maxNativeZoom: 16 })
  ];
}

function satelliteLayer(): L.TileLayer {
  return L.tileLayer(SATELLITE_TILES, {
    attribution: SATELLITE_ATTR,
    maxZoom: 19
  });
}

function placeKey(zone: MapZone): string {
  return zone.market === 'AE' ? (zone.emirate ?? zone.city) : zone.city;
}

function deconflict(
  map: L.Map,
  items: Array<{ id: string; lat: number; lng: number; width: number; height: number }>
): Record<string, [number, number]> {
  const placed: Array<{ x: number; y: number; width: number; height: number }> = [];
  const next: Record<string, [number, number]> = {};
  items.forEach((item) => {
    const origin = map.latLngToContainerPoint([item.lat, item.lng]);
    let point = L.point(origin.x, origin.y);
    for (let step = 0; step < 18; step += 1) {
      const hit = placed.some(
        (other) =>
          Math.abs(point.x - other.x) < (item.width + other.width) / 2 + 6 &&
          Math.abs(point.y - other.y) < (item.height + other.height) / 2 + 6
      );
      if (!hit) break;
      const angle = -Math.PI / 2 + step * 0.85;
      const radius = 18 + step * 8;
      point = L.point(origin.x + Math.cos(angle) * radius, origin.y + Math.sin(angle) * radius);
    }
    placed.push({ x: point.x, y: point.y, width: item.width, height: item.height });
    const latLng = map.containerPointToLatLng(point);
    next[item.id] = [latLng.lat, latLng.lng];
  });
  return next;
}

export function GeographicMap({
  market,
  zones,
  locale,
  unit,
  copy,
  selectedId,
  hoveredId,
  place,
  onSelect,
  onHover,
  onPlaceRequest
}: {
  market: MarketId;
  zones: MapZone[];
  locale: CarteLocale;
  unit: PriceUnit;
  copy: CarteCopy;
  selectedId: string | null;
  hoveredId: string | null;
  place: string;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onPlaceRequest?: (place: string) => void;
}) {
  const { rates } = useCurrency();
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tilesRef = useRef<L.Layer[]>([]);
  const markersRef = useRef<L.Marker[]>([]);
  const onSelectRef = useRef(onSelect);
  const onHoverRef = useRef(onHover);
  const onPlaceRequestRef = useRef(onPlaceRequest);
  const [layer, setLayer] = useState<MapLayerId>('plan');
  const [mapReady, setMapReady] = useState(0);
  const [zoom, setZoom] = useState(market === 'MA' ? 6 : 7);
  const [viewTick, setViewTick] = useState(0);
  const skipSelectFly = useRef(true);
  const skipPlaceFly = useRef(true);
  const prevSelectedId = useRef(selectedId);
  const ignoreSelectFly = useRef(false);
  onSelectRef.current = onSelect;
  onHoverRef.current = onHover;
  onPlaceRequestRef.current = onPlaceRequest;
  const focusId = hoveredId || selectedId;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const boot = () => {
      if (mapRef.current || el.clientHeight < 40 || el.clientWidth < 40) return;
      const map = L.map(el, {
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: false,
        worldCopyJump: false,
        maxBounds: HUB_MAX_BOUNDS[market],
        maxBoundsViscosity: 1,
        minZoom: market === 'MA' ? 5 : 6,
        maxZoom: 18
      });
      mapRef.current = map;
      map.fitBounds(boundsForView(market, 'all'), {
        animate: false,
        paddingTopLeft: [28, 36],
        paddingBottomRight: [28, 52]
      });
      setZoom(map.getZoom());
      map.on('zoomend moveend', () => {
        setZoom(map.getZoom());
        setViewTick((n) => n + 1);
      });
      map.whenReady(() => {
        if (mapRef.current !== map) return;
        map.invalidateSize();
        setMapReady((n) => n + 1);
      });
    };

    boot();
    const observer = new ResizeObserver(() => {
      if (!mapRef.current) boot();
      else mapRef.current.invalidateSize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      tilesRef.current = [];
      markersRef.current = [];
    };
  }, [market]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    tilesRef.current.forEach((tile) => map.removeLayer(tile));
    const next = layer === 'satellite' ? [satelliteLayer()] : planLayers();
    next.forEach((tile) => tile.addTo(map));
    tilesRef.current = next;
  }, [layer, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    markersRef.current.forEach((marker) => map.removeLayer(marker));
    markersRef.current = [];

    const clustered = zoom < CLUSTER_ZOOM && place === 'all';
    if (clustered) {
      const groups = new Map<string, MapZone[]>();
      zones.forEach((zone) => {
        const key = placeKey(zone);
        groups.set(key, [...(groups.get(key) ?? []), zone]);
      });
      const clusterItems = [...groups.entries()].map(([key, group]) => ({
        id: key,
        lat: group.reduce((sum, zone) => sum + zone.lat, 0) / group.length,
        lng: group.reduce((sum, zone) => sum + zone.lng, 0) / group.length,
        width: 124,
        height: 30
      }));
      const clusterPoints = deconflict(map, clusterItems);
      const markers = [...groups.entries()].map(([key, group]) => {
        const [lat, lng] = clusterPoints[key] ?? [
          group.reduce((sum, zone) => sum + zone.lat, 0) / group.length,
          group.reduce((sum, zone) => sum + zone.lng, 0) / group.length
        ];
        const active = group.some((zone) => zone.id === focusId);
        const label = tLocal(group[0].market === 'AE' && group[0].emirateName ? group[0].emirateName : group[0].cityName, locale);
        const icon = L.divIcon({
          className: '',
          html: pillHtml(label, active, true),
          iconSize: [132, 30],
          iconAnchor: [66, 15]
        });
        const marker = L.marker([lat, lng], { icon, title: label, keyboard: true, riseOnHover: true }).addTo(map);
        marker.on('click', () => {
          onPlaceRequestRef.current?.(key);
          const bounds = PLACE_BOUNDS[key];
          if (bounds) {
            map.flyToBounds(bounds, {
              duration: 0.85,
              paddingTopLeft: [40, 56],
              paddingBottomRight: [40, 48],
              maxZoom: 12
            });
          }
        });
        return marker;
      });
      markersRef.current = markers;
      return;
    }

    const compact = map.getSize().x < 480 || zoom < 12;
    const zonePoints = deconflict(
      map,
      zones.map((zone) => ({
        id: zone.id,
        lat: zone.lat,
        lng: zone.lng,
        width: compact ? 96 : 128,
        height: 28
      }))
    );
    const markers = zones.map((zone) => {
      const active = focusId === zone.id;
      const fullLabel = pillLabel(zone.medianMadSqm, unit, locale, rates);
      const label = compact
        ? `${formatInt(Math.round(convertMad(zone.medianMadSqm, unit, rates)), locale)}/m²`
        : fullLabel;
      const [lat, lng] = zonePoints[zone.id] ?? [zone.lat, zone.lng];
      const icon = L.divIcon({
        className: '',
        html: pillHtml(label, active),
        iconSize: compact ? [96, 28] : [128, 28],
        iconAnchor: compact ? [48, 14] : [64, 14]
      });
      const marker = L.marker([lat, lng], {
        icon,
        title: `${tLocal(zone.name, locale)} · ${fullLabel}`,
        keyboard: true,
        riseOnHover: true
      }).addTo(map);
      marker.on('click', () => onSelectRef.current(zone.id));
      marker.on('mouseover', () => onHoverRef.current(zone.id));
      marker.on('mouseout', () => onHoverRef.current(null));
      return marker;
    });
    markersRef.current = markers;
  }, [zones, unit, locale, rates, focusId, mapReady, zoom, place, viewTick]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (skipPlaceFly.current) {
      skipPlaceFly.current = false;
      return;
    }
    ignoreSelectFly.current = true;
    map.flyToBounds(boundsForView(market, place), {
      duration: 0.85,
      paddingTopLeft: [40, 56],
      paddingBottomRight: [40, 48],
      maxZoom: place === 'all' ? 8 : 12
    });
    const timer = window.setTimeout(() => {
      ignoreSelectFly.current = false;
    }, 900);
    return () => window.clearTimeout(timer);
  }, [place, market, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (skipSelectFly.current) {
      skipSelectFly.current = false;
      prevSelectedId.current = selectedId;
      return;
    }
    if (prevSelectedId.current === selectedId) return;
    prevSelectedId.current = selectedId;
    if (ignoreSelectFly.current) return;
    const selected = selectedId ? zones.find((zone) => zone.id === selectedId) : null;
    if (!selected) return;
    map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 13), { duration: 0.85 });
  }, [selectedId, zones, mapReady]);

  return (
    <div className="tivela-carte-map flex h-full min-h-[420px] w-full flex-col" dir="ltr">
      <div className="flex justify-end px-3 py-2">
        <div className="inline-flex overflow-hidden rounded-full border border-[#E7E3DC] bg-[#FAF9F6]">
          <button
            type="button"
            onClick={() => setLayer('plan')}
            className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${
              layer === 'plan' ? 'bg-[#111111] text-[#FAF9F6]' : 'text-[#111111]'
            }`}
            aria-pressed={layer === 'plan'}
          >
            {copy.layerPlan}
          </button>
          <button
            type="button"
            onClick={() => setLayer('satellite')}
            className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${
              layer === 'satellite' ? 'bg-[#111111] text-[#FAF9F6]' : 'text-[#111111]'
            }`}
            aria-pressed={layer === 'satellite'}
          >
            {copy.layerSatellite}
          </button>
        </div>
      </div>
      <div
        ref={ref}
        className="min-h-0 w-full flex-1"
        role="application"
        aria-label={market === 'MA' ? copy.moroccoPlate : copy.uaePlate}
      />
    </div>
  );
}
