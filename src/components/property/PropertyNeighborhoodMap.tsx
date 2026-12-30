'use client';

import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');
import 'maplibre-gl/dist/maplibre-gl.css';
import { mapFocus, resolveZoneBand, type PropertyLocale } from './dossier-math';
import { propertyCopy } from './copy';
import type { Property } from '@/lib/types';
import { marketMaxBounds } from '@/components/map/atlas-geo';
import '@/components/map/atlas.css';

const STYLE_PLAN = 'https://tiles.openfreemap.org/styles/positron';
const SATELLITE_STYLE = {
  version: 8 as const,
  sources: {
    esri: {
      type: 'raster' as const,
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      attribution: 'Tiles © Esri'
    }
  },
  layers: [{ id: 'esri', type: 'raster' as const, source: 'esri' }]
};

export function PropertyNeighborhoodMap({
  property,
  locale
}: {
  property: Property;
  locale: PropertyLocale;
}) {
  const copy = propertyCopy(locale);
  const zone = resolveZoneBand(property);
  const focus = mapFocus(property, zone);
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [mode, setMode] = useState<'plan' | 'satellite'>('plan');
  const [ready, setReady] = useState(0);
  const market = property.currency === 'AED' ? 'AE' : 'MA';

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const map = new MapLibreMap({
      container: el,
      style: STYLE_PLAN,
      center: [focus.lng, focus.lat],
      zoom: focus.discreet ? 14 : 15.2,
      pitch: 48,
      maxBounds: marketMaxBounds(market),
      minZoom: 11,
      maxZoom: 18,
      attributionControl: { compact: true },
      cooperativeGestures: true
    });
    map.addControl(new NavigationControl({ visualizePitch: true }), 'bottom-right');
    map.on('load', () => {
      if (map.getSource('openmaptiles') && !map.getLayer('tivela-buildings-3d')) {
        map.addLayer({
          id: 'tivela-buildings-3d',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 13,
          paint: {
            'fill-extrusion-color': '#d5def0',
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': 0.8
          }
        });
      }
      const marker = document.createElement('div');
      marker.className = 'tivela-atlas-pin is-active';
      marker.innerHTML = '<span class="tivela-atlas-pin-card"><span>Tivela</span></span><span class="tivela-atlas-pin-stem"></span>';
      new Marker({ element: marker, anchor: 'bottom' }).setLngLat([focus.lng, focus.lat]).addTo(map);
      setReady((n) => n + 1);
    });
    mapRef.current = map;
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, [focus.lat, focus.lng, focus.discreet, market]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setStyle(mode === 'satellite' ? SATELLITE_STYLE : STYLE_PLAN);
  }, [mode, ready]);

  return (
    <div className="tivela-atlas overflow-hidden rounded-[24px] border border-white/70 bg-[#eef1f5]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/60 px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5c6370]">{copy.gps}</p>
          <p className="mt-1 text-sm tabular-nums text-[#111114]" dir="ltr">
            {focus.lat.toFixed(4)} · {focus.lng.toFixed(4)}
          </p>
        </div>
        <div className="inline-flex rounded-full bg-white/80 p-1" role="group" aria-label={`${copy.plan} / ${copy.satellite}`}>
          <button type="button" onClick={() => setMode('plan')} className={`min-h-11 rounded-full px-3 text-xs font-semibold ${mode === 'plan' ? 'bg-[#111114] text-white' : ''}`}>
            {copy.plan}
          </button>
          <button type="button" onClick={() => setMode('satellite')} className={`min-h-11 rounded-full px-3 text-xs font-semibold ${mode === 'satellite' ? 'bg-[#111114] text-white' : ''}`}>
            {copy.satellite}
          </button>
        </div>
      </div>
      <div className="h-[320px] w-full md:h-[440px]">
        <div ref={ref} className="h-full w-full" aria-label={copy.mapTitle} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/60 px-4 py-3 text-xs text-[#5c6370]">
        <span>
          {copy.radius} · <span dir="ltr">{focus.radiusM} m</span>
        </span>
        {focus.discreet ? <span>{copy.discreet}</span> : null}
      </div>
    </div>
  );
}
