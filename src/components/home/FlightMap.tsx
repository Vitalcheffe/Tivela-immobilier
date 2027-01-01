'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { cameraAt } from './flight-path';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const STYLE_PLAN = 'https://tiles.openfreemap.org/styles/positron';

function firstLabelLayer(map: MapLibreMap): string | undefined {
  const layers = map.getStyle()?.layers ?? [];
  return layers.find((layer) => layer.type === 'symbol' && layer.layout && 'text-field' in (layer.layout ?? {}))?.id;
}

function quietBasemap(map: MapLibreMap) {
  for (const id of ['boundary_disputed', 'highway-shield-non-us', 'highway-name-minor', 'label_other']) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none');
  }
  if (map.getLayer('water')) map.setPaintProperty('water', 'fill-color', '#9ec9e4');
  if (map.getLayer('landuse_residential')) map.setPaintProperty('landuse_residential', 'fill-color', '#eceae4');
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
        'fill-extrusion-color': '#e7eef8',
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 9],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.88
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
    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container: ref.current,
        style: STYLE_PLAN,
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
      quietBasemap(map);
      ensureBuildings(map);
      try {
        map.setSky({
          'sky-color': '#9ec7ea',
          'horizon-color': '#eef4f8',
          'fog-color': '#e8eef3',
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

    const observer = new ResizeObserver(() => map.resize());
    observer.observe(ref.current);

    let frame = 0;
    let last = -1;
    let settled = false;
    const tick = () => {
      const next = progressRef.current;
      // isStyleLoaded() drops while tiles stream in. Gating on it freezes the camera mid-flight.
      if (ready && mapRef.current && Math.abs(next - last) > 0.0008) {
        applyCamera(map, next);
        last = next;
        settled = false;
      } else if (ready && mapRef.current && !settled && last >= 0) {
        map.triggerRepaint();
        settled = true;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const onIdle = () => {
      if (!ready || !mapRef.current) return;
      applyCamera(map, progressRef.current);
      map.triggerRepaint();
    };
    map.on('idle', onIdle);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      map.off('idle', onIdle);
      map.remove();
      mapRef.current = null;
    };
    // Map is created once. Camera updates are read from progressRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={ref} className="h-full w-full" aria-hidden />;
}
