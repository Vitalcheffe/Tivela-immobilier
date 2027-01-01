'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './atlas.css';
import { marketBounds, marketMaxBounds, type Locale, type MarketId } from './atlas-geo';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf } from '@/lib/market/zone-label';

const ESRI_LIGHT_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_LIGHT_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

export function AtlasFallback({
  market,
  zones,
  locale,
  selectedId,
  labels,
  names,
  onSelect
}: {
  market: MarketId;
  zones: ZoneMedian[];
  locale: Locale;
  selectedId: string;
  labels: Record<string, string>;
  names?: Record<string, string>;
  onSelect: (slug: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const bounds = marketBounds(market);
    const max = marketMaxBounds(market);
    const map = L.map(ref.current, {
      zoomControl: true,
      attributionControl: true,
      maxBounds: [
        [max[0][1], max[0][0]],
        [max[1][1], max[1][0]]
      ],
      maxBoundsViscosity: 1,
      minZoom: market === 'MA' ? 5 : 6
    });
    L.tileLayer(ESRI_LIGHT_BASE, { attribution: 'Tiles © Esri', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    L.tileLayer(ESRI_LIGHT_REF, { attribution: '', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    map.fitBounds([
      [bounds[0][1], bounds[0][0]],
      [bounds[1][1], bounds[1][0]]
    ]);

    const maskUrl = market === 'AE' ? '/geo/uae-mask.json' : '/geo/morocco-mask.json';
    fetch(maskUrl)
      .then((response) => response.json())
      .then((geo) => {
        L.geoJSON(geo, { style: { color: 'transparent', fillColor: '#e7edf1', fillOpacity: 0.9, weight: 0 } }).addTo(map);
      })
      .catch(() => undefined);

    if (market === 'MA') {
      fetch('/geo/morocco-internal-cover.json')
        .then((response) => response.json())
        .then((geo) => {
          L.geoJSON(geo, { style: { color: '#e6ebe7', weight: 6, opacity: 0.95 } }).addTo(map);
        })
        .catch(() => undefined);
    }

    const markers = zones.map((zone) => {
      const icon = L.divIcon({
        className: '',
        html: `<button type="button" class="tivela-atlas-pill${zone.slug === selectedId ? ' is-active' : ''}"><span class="tivela-atlas-pill-name">${names?.[zone.slug] ?? zoneNameOf(zone, locale)}</span><span>${labels[zone.slug] ?? ''}</span></button>`,
        iconSize: [132, 36],
        iconAnchor: [66, 18]
      });
      const marker = L.marker([zone.lat, zone.lng], { icon, title: zoneNameOf(zone, locale) }).addTo(map);
      marker.on('click', () => onSelect(zone.slug));
      return marker;
    });

    return () => {
      markers.forEach((marker) => marker.remove());
      map.remove();
    };
  }, [market, zones, locale, selectedId, labels, names, onSelect]);

  return <div ref={ref} className="tivela-atlas-fallback h-full w-full" />;
}
