'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const CARTO_PLAN_TILES = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const ESRI_LIGHT_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_LIGHT_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

function cartoKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_CARTO_API_KEY;
  return key && key.trim() ? key.trim() : undefined;
}

export function AdvisorMapSnippet({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = L.map(ref.current, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: false
    }).setView([lat, lng], 13);

    const key = cartoKey();
    if (key) {
      L.tileLayer(`${CARTO_PLAN_TILES}?key=${encodeURIComponent(key)}`, {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);
    } else {
      L.tileLayer(ESRI_LIGHT_BASE, { attribution: 'Tiles &copy; Esri', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
      L.tileLayer(ESRI_LIGHT_REF, { attribution: 'Tiles &copy; Esri', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    }

    L.circleMarker([lat, lng], {
      radius: 8,
      color: '#111111',
      weight: 2,
      fillColor: '#FAF9F6',
      fillOpacity: 1
    })
      .addTo(map)
      .bindTooltip(label, { permanent: false });

    const timer = window.setTimeout(() => map.invalidateSize(), 80);
    return () => {
      window.clearTimeout(timer);
      map.remove();
    };
  }, [lat, lng, label]);

  return <div ref={ref} className="mt-2 h-40 w-full overflow-hidden rounded-xl border border-[#E7E3DC]" role="img" aria-label={label} />;
}
