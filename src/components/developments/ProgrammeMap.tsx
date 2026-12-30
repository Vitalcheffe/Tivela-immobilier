'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const PLAN_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const PLAN_LABEL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

export function ProgrammeMap({
  lat,
  lng,
  label,
  country
}: {
  lat: number;
  lng: number;
  label: string;
  country: 'MA' | 'AE';
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = L.map(ref.current, {
      zoomControl: true,
      attributionControl: true,
      maxBounds: country === 'MA' ? [[27.4, -13.4], [36.1, -0.9]] : [[22.6, 51.4], [26.5, 56.6]],
      maxBoundsViscosity: 0.85
    }).setView([lat, lng], 13);
    L.tileLayer(PLAN_BASE, { attribution: 'Tiles &copy; Esri' }).addTo(map);
    L.tileLayer(PLAN_LABEL, { attribution: '' }).addTo(map);
    const icon = L.divIcon({
      className: '',
      html: `<div style="background:#111;color:#fff;border-radius:999px;padding:6px 10px;font:600 11px/1 sans-serif;white-space:nowrap">${label.replace(/</g, '')}</div>`,
      iconSize: [120, 28],
      iconAnchor: [60, 14]
    });
    L.marker([lat, lng], { icon }).addTo(map);
    return () => {
      map.remove();
    };
  }, [lat, lng, label, country]);

  return <div ref={ref} className="h-full min-h-[320px] w-full overflow-hidden rounded-[24px] border border-[#E7E3DC]" />;
}
