'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { cameraAt } from './flight-path';
import { loadQuietPlanStyle, silenceShieldLayers } from '@/components/map/maplibre-quiet';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

function firstLabelLayer(map: MapLibreMap): string | undefined {
  const layers = map.getStyle()?.layers ?? [];
  return layers.find((layer) => layer.type === 'symbol' && layer.layout && 'text-field' in (layer.layout ?? {}))?.id;
}

function paint(map: MapLibreMap, id: string, property: 'background-color' | 'fill-color' | 'fill-outline-color' | 'line-color' | 'text-color' | 'text-halo-color', value: string) {
  if (map.getLayer(id)) map.setPaintProperty(id, property, value);
}

function quietBasemap(map: MapLibreMap) {
  silenceShieldLayers(map);
  for (const id of [
    'boundary_disputed',
    'highway-name-minor',
    'highway-name-path',
    'label_other',
    'label_village',
    'waterway_line_label',
    'water_name_line_label'
  ]) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none');
  }
  paint(map, 'background', 'background-color', '#F3EEE6');
  paint(map, 'park', 'fill-color', '#E4DDD0');
  paint(map, 'landcover_wood', 'fill-color', '#DDD4C4');
  paint(map, 'landuse_residential', 'fill-color', '#EBE3D6');
  paint(map, 'building', 'fill-color', '#E7DFD2');
  paint(map, 'building', 'fill-outline-color', '#D8D2C7');
  paint(map, 'water', 'fill-color', '#1B4F72');
  paint(map, 'waterway', 'line-color', '#245E82');
  for (const id of ['highway_minor', 'highway_path', 'highway_major_inner', 'highway_motorway_inner', 'highway_motorway_bridge_inner']) {
    paint(map, id, 'line-color', '#F7F3EC');
  }
  for (const id of ['highway_major_casing', 'highway_motorway_casing', 'highway_motorway_bridge_casing', 'tunnel_motorway_casing']) {
    paint(map, id, 'line-color', '#D8D2C7');
  }
  for (const id of ['label_town', 'label_city', 'label_city_capital', 'label_country_1', 'label_country_2', 'label_state']) {
    paint(map, id, 'text-color', '#111111');
    paint(map, id, 'text-halo-color', '#FAF9F6');
  }
  paint(map, 'water_name_point_label', 'text-color', '#E7E3DC');
  paint(map, 'water_name_point_label', 'text-halo-color', '#1B4F72');
}

function ensureBuildings(map: MapLibreMap) {
  if (!map.getSource('openmaptiles') || map.getLayer('tivela-flight-buildings')) return;
  map.addLayer(
    {
      id: 'tivela-flight-buildings',
      type: 'fill-extrusion',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 12.2,
      filter: ['!=', ['get', 'hide_3d'], true],
      paint: {
        'fill-extrusion-color': '#F6F1E8',
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 9],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.94,
        'fill-extrusion-vertical-gradient': true
      }
    },
    firstLabelLayer(map)
  );
}

function applyCamera(map: MapLibreMap, progress: number) {
  const camera = cameraAt(progress);
  map.jumpTo({ center: [camera.lng, camera.lat], zoom: camera.zoom, pitch: camera.pitch, bearing: camera.bearing });
}

export function FlightMap({
  progressRef,
  onReady
}: {
  progressRef: { current: number };
  onReady: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const start = cameraAt(0);
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    let cancelled = false;
    let map: MapLibreMap | null = null;
    let observer: ResizeObserver | null = null;
    let frame = 0;
    let onIdle: (() => void) | null = null;

    void (async () => {
      const style = await loadQuietPlanStyle();
      if (cancelled || !ref.current) return;
      try {
        map = new MapLibreMap({
          container: ref.current,
          style,
          center: [start.lng, start.lat],
          zoom: start.zoom,
          pitch: start.pitch,
          bearing: start.bearing,
          maxPitch: 68,
          interactive: false,
          attributionControl: { compact: true },
          fadeDuration: 0,
          pixelRatio: Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5),
          maxTileCacheSize: mobile ? 48 : 96
        });
      } catch {
        return;
      }
      mapRef.current = map;
      let ready = false;

      map.on('load', () => {
        if (!map) return;
        quietBasemap(map);
        ensureBuildings(map);
        try {
          map.setSky({
            'sky-color': '#D7E4EE',
            'horizon-color': '#F6F1E8',
            'fog-color': '#F3EEE6',
            'sky-horizon-blend': 0.55,
            'horizon-fog-blend': 0.45,
            'fog-ground-blend': 0.15
          });
        } catch {
          /* Style may not support sky. */
        }
        ready = true;
        applyCamera(map, progressRef.current);
        onReady();
      });

      observer = new ResizeObserver(() => map?.resize());
      observer.observe(ref.current);

      let last = -1;
      let settled = false;
      const tick = () => {
        const next = progressRef.current;
        // isStyleLoaded() drops while tiles stream in. Gating on it freezes the camera mid-flight.
        if (ready && mapRef.current && Math.abs(next - last) > 0.0008) {
          applyCamera(mapRef.current, next);
          last = next;
          settled = false;
        } else if (ready && mapRef.current && !settled && last >= 0) {
          mapRef.current.triggerRepaint();
          settled = true;
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);

      onIdle = () => {
        if (!ready || !mapRef.current) return;
        applyCamera(mapRef.current, progressRef.current);
        mapRef.current.triggerRepaint();
      };
      map.on('idle', onIdle);
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      if (map && onIdle) map.off('idle', onIdle);
      map?.remove();
      mapRef.current = null;
    };
    // Map is created once. Camera updates are read from progressRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={ref} className="h-full w-full" aria-hidden />;
}
