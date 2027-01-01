'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ESRI_LIGHT_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_LIGHT_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

export function LandingMapStop({
  lat,
  lng,
  label
}: {
  lat: number;
  lng: number;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = L.map(ref.current, { scrollWheelZoom: false, attributionControl: true }).setView([lat, lng], 11);
    L.tileLayer(ESRI_LIGHT_BASE, { attribution: 'Tiles &copy; Esri' }).addTo(map);
    L.tileLayer(ESRI_LIGHT_REF, { attribution: '' }).addTo(map);
    L.circleMarker([lat, lng], { radius: 8, color: '#111111', fillColor: '#111111', fillOpacity: 0.85 }).addTo(map).bindPopup(label);
    return () => {
      map.remove();
    };
  }, [lat, lng, label]);

  return <div ref={ref} className="h-[280px] w-full overflow-hidden rounded-[20px] border border-[#E7E3DC]" />;
}
