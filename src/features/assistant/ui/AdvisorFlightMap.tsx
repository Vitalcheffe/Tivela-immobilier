'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const STYLE_PLAN = 'https://tiles.openfreemap.org/styles/positron';

export function AdvisorFlightMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = new MapLibreMap({
      container: ref.current,
      style: STYLE_PLAN,
      center: [lng, lat],
      zoom: 4.2,
      pitch: 42,
      attributionControl: { compact: true }
    });
    const marker = new Marker({ color: '#111111' }).setLngLat([lng, lat]).addTo(map);
    map.on('load', () => {
      map.flyTo({
        center: [lng, lat],
        zoom: 13.4,
        pitch: 52,
        bearing: -18,
        duration: reduced ? 0 : 2200,
        essential: true
      });
    });
    return () => {
      marker.remove();
      map.remove();
    };
  }, [lat, lng]);

  return <div ref={ref} className="mt-2 h-44 w-full overflow-hidden rounded-xl border border-[#E7E3DC]" role="img" aria-label={label} />;
}
