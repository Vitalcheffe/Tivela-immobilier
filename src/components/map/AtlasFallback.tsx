'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { AtlasCopy } from './atlas-copy';
import { marketBounds, type MarketId } from './atlas-geo';
import type { CarteLocale, MapZone, PriceUnit } from './zones';
import { formatUnitPrice, tLocal } from './zones';
import type { RateTable } from '@/lib/types';

const ESRI_LIGHT_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_LIGHT_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

export function AtlasFallback({
  market,
  zones,
  locale,
  unit,
  rates,
  copy,
  selectedId,
  onSelect
}: {
  market: MarketId;
  zones: MapZone[];
  locale: CarteLocale;
  unit: PriceUnit;
  rates: RateTable;
  copy: AtlasCopy;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bounds = marketBounds(market);
    const map = L.map(el, {
      zoomControl: true,
      attributionControl: true,
      scrollWheelZoom: false,
      maxBounds: [
        [bounds[0][1] - 1.2, bounds[0][0] - 1.2],
        [bounds[1][1] + 1.2, bounds[1][0] + 1.2]
      ],
      maxBoundsViscosity: 1,
      minZoom: market === 'MA' ? 5 : 6
    });
    L.tileLayer(ESRI_LIGHT_BASE, { attribution: 'Tiles &copy; Esri', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    L.tileLayer(ESRI_LIGHT_REF, { attribution: 'Tiles &copy; Esri', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    map.fitBounds([
      [bounds[0][1], bounds[0][0]],
      [bounds[1][1], bounds[1][0]]
    ]);
    zones.forEach((zone) => {
      const marker = L.circleMarker([zone.lat, zone.lng], {
        radius: selectedId === zone.id ? 9 : 6,
        color: '#111114',
        weight: 1,
        fillColor: selectedId === zone.id ? '#2f55ff' : '#ffffff',
        fillOpacity: 0.95
      }).addTo(map);
      marker.bindTooltip(`${tLocal(zone.name, locale)} · ${formatUnitPrice(zone.medianMadSqm, unit, locale, rates)}`);
      marker.on('click', () => onSelect(zone.id));
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [market, zones, locale, unit, rates, selectedId, onSelect]);

  return (
    <div className="flex h-full min-h-[420px] flex-col bg-[#eef1f5]">
      <p className="px-4 py-2 text-xs text-[#5c6370]">{copy.fallbackBody}</p>
      <div ref={ref} className="min-h-0 flex-1" />
    </div>
  );
}
