'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './carte-map.css';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { CarteCopy } from './copy';
import {
  HUB_MAX_BOUNDS,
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

const PLAN_TILES = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const SATELLITE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const PLAN_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';
const SATELLITE_ATTR = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community';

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

function pillHtml(label: string, active: boolean): string {
  return `<div class="tivela-price-pill${active ? ' is-active' : ''}">${escapeHtml(label)}</div>`;
}

function tileLayer(kind: MapLayerId): L.TileLayer {
  if (kind === 'satellite') {
    return L.tileLayer(SATELLITE_TILES, {
      attribution: SATELLITE_ATTR,
      maxZoom: 19
    });
  }
  return L.tileLayer(PLAN_TILES, {
    attribution: PLAN_ATTR,
    subdomains: 'abcd',
    maxZoom: 20,
    detectRetina: true
  });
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
  onHover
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
}) {
  const { rates } = useCurrency();
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tilesRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const onSelectRef = useRef(onSelect);
  const onHoverRef = useRef(onHover);
  const [layer, setLayer] = useState<MapLayerId>('plan');
  const [mapReady, setMapReady] = useState(0);
  const skipSelectFly = useRef(true);
  const skipPlaceFly = useRef(true);
  onSelectRef.current = onSelect;
  onHoverRef.current = onHover;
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
      const tiles = tileLayer('plan');
      tiles.addTo(map);
      tilesRef.current = tiles;
      map.fitBounds(boundsForView(market, 'all'), { animate: false, padding: [28, 28] });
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
      tilesRef.current = null;
      markersRef.current = [];
    };
  }, [market]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tilesRef.current) map.removeLayer(tilesRef.current);
    const tiles = tileLayer(layer);
    tiles.addTo(map);
    tilesRef.current = tiles;
  }, [layer, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    markersRef.current.forEach((marker) => map.removeLayer(marker));
    markersRef.current = [];

    const markers = zones.map((zone) => {
      const active = focusId === zone.id;
      const label = pillLabel(zone.medianMadSqm, unit, locale, rates);
      const icon = L.divIcon({
        className: '',
        html: pillHtml(label, active),
        iconSize: [118, 28],
        iconAnchor: [59, 14]
      });
      const marker = L.marker([zone.lat, zone.lng], {
        icon,
        title: `${tLocal(zone.name, locale)} · ${label}`,
        keyboard: true,
        riseOnHover: true
      }).addTo(map);
      marker.on('click', () => onSelectRef.current(zone.id));
      marker.on('mouseover', () => onHoverRef.current(zone.id));
      marker.on('mouseout', () => onHoverRef.current(null));
      return marker;
    });
    markersRef.current = markers;
  }, [zones, unit, locale, rates, focusId, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (skipPlaceFly.current) {
      skipPlaceFly.current = false;
      return;
    }
    map.flyToBounds(boundsForView(market, place), {
      duration: 0.85,
      padding: [32, 32],
      maxZoom: place === 'all' ? 8 : 13
    });
  }, [place, market, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (skipSelectFly.current) {
      skipSelectFly.current = false;
      return;
    }
    const selected = selectedId ? zones.find((zone) => zone.id === selectedId) : null;
    if (!selected) return;
    map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 13), { duration: 0.85 });
  }, [selectedId, zones, mapReady]);

  return (
    <div className="tivela-carte-map relative h-full min-h-[420px] w-full" dir="ltr">
      <div
        ref={ref}
        className="h-full min-h-[420px] w-full"
        role="application"
        aria-label={market === 'MA' ? copy.moroccoPlate : copy.uaePlate}
      />
      <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex justify-end">
        <div className="pointer-events-auto inline-flex overflow-hidden rounded-full border border-[#E7E3DC] bg-[#FAF9F6] shadow-[0_10px_24px_-16px_rgba(17,17,17,0.45)]">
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
    </div>
  );
}
