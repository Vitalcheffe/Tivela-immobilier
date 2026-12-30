'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { OffPlanProgramme } from '@/lib/programmes';

const PLAN_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const PLAN_LABEL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

const HUB_BOUNDS = {
  MA: L.latLngBounds([27.4, -13.4], [36.1, -0.9]),
  AE: L.latLngBounds([22.6, 51.4], [26.5, 56.6])
};

export function ProgrammeHubMap({
  programmes,
  activeSlug,
  onSelect,
  hub = 'MA'
}: {
  programmes: OffPlanProgramme[];
  activeSlug: string | null;
  onSelect: (slug: string) => void;
  hub?: 'MA' | 'AE';
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = L.map(ref.current, {
      zoomControl: true,
      attributionControl: true,
      maxBounds: HUB_BOUNDS[hub],
      maxBoundsViscosity: 0.85
    });
    L.tileLayer(PLAN_BASE, { attribution: 'Tiles &copy; Esri' }).addTo(map);
    L.tileLayer(PLAN_LABEL).addTo(map);
    const markers = programmes.filter((item) => item.lat != null && item.lng != null && item.country === hub);
    const group = L.featureGroup();
    for (const programme of markers) {
      const active = programme.slug === activeSlug;
      const icon = L.divIcon({
        className: '',
        html: `<div style="background:${active ? '#111' : '#fff'};color:${active ? '#fff' : '#111'};border:1px solid #111;border-radius:999px;padding:6px 10px;font:700 11px/1 sans-serif">${programme.priceFrom ? `${Math.round(programme.priceFrom / 1000)}k ${programme.currency}` : '•'}</div>`,
        iconSize: [64, 28],
        iconAnchor: [32, 14]
      });
      const marker = L.marker([programme.lat as number, programme.lng as number], { icon });
      marker.on('click', () => onSelect(programme.slug));
      marker.addTo(group);
    }
    group.addTo(map);
    if (markers.length) map.fitBounds(group.getBounds().pad(0.35), { maxZoom: 12 });
    else map.fitBounds(HUB_BOUNDS[hub]);
    return () => {
      map.remove();
    };
  }, [programmes, activeSlug, onSelect, hub]);

  return <div ref={ref} className="h-full min-h-[360px] w-full overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white" />;
}
