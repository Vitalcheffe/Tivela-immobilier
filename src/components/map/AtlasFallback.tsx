'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './atlas.css';
import { marketBounds, type MarketId } from './atlas-geo';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf } from '@/lib/data';

const ESRI_LIGHT_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_LIGHT_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

export function AtlasFallback({
  market,
  zones,
  locale,
  selectedId,
  onSelect
}: {
  market: MarketId;
  zones: ZoneMedian[];
  locale: 'fr' | 'en' | 'ar';
  selectedId: string;
  onSelect: (slug: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const bounds = marketBounds(market);
    const map = L.map(ref.current, { zoomControl: true, attributionControl: true });
    L.tileLayer(ESRI_LIGHT_BASE, { attribution: 'Tiles © Esri' }).addTo(map);
    L.tileLayer(ESRI_LIGHT_REF, { attribution: '' }).addTo(map);
    map.fitBounds([
      [bounds[0][1], bounds[0][0]],
      [bounds[1][1], bounds[1][0]]
    ]);
    const markers = zones.map((zone) => {
      const marker = L.circleMarker([zone.lat, zone.lng], {
        radius: zone.slug === selectedId ? 10 : 7,
        color: '#111111',
        weight: 1,
        fillColor: zone.slug === selectedId ? '#1d6fd8' : '#ffffff',
        fillOpacity: 0.95
      }).addTo(map);
      marker.bindTooltip(zoneNameOf(zone, locale));
      marker.on('click', () => onSelect(zone.slug));
      return marker;
    });
    return () => {
      markers.forEach((marker) => marker.remove());
      map.remove();
    };
  }, [market, zones, locale, selectedId, onSelect]);

  return <div ref={ref} className="tivela-atlas-fallback h-full min-h-[420px] w-full" />;
}
