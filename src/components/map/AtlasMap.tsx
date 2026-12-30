'use client';

import { useEffect, useRef } from 'react';
import { Map as MapLibreMap, NavigationControl, setWorkerUrl, type GeoJSONSource } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './atlas.css';
import { marketBounds, marketMaxBounds, type MarketId } from './atlas-geo';
import type { ZoneMedian } from '@/lib/data';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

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

export type HeatMetric = 'price' | 'yield';

function ring(lng: number, lat: number, size = 0.09): [number, number][] {
  return [
    [lng - size, lat - size],
    [lng + size, lat - size],
    [lng + size, lat + size],
    [lng - size, lat + size],
    [lng - size, lat - size]
  ];
}

function colorFor(value: number, min: number, max: number, metric: HeatMetric): string {
  const t = max === min ? 0.5 : (value - min) / (max - min);
  if (metric === 'yield') {
    const g = Math.round(90 + t * 90);
    return `rgb(15, ${g + 70}, 90)`;
  }
  const b = Math.round(90 + t * 120);
  return `rgb(29, ${Math.round(80 + t * 40)}, ${b + 80})`;
}

function collection(
  zones: ZoneMedian[],
  metric: HeatMetric,
  values: Record<string, number>,
  selectedId: string,
  dimIds: Set<string>
) {
  const nums = zones.map((zone) => values[zone.slug] ?? 0);
  const min = Math.min(...nums, 0);
  const max = Math.max(...nums, 1);
  return {
    type: 'FeatureCollection' as const,
    features: zones.map((zone) => {
      const value = values[zone.slug] ?? 0;
      const height = 400 + ((value - min) / Math.max(1, max - min)) * 9000;
      return {
        type: 'Feature' as const,
        properties: {
          slug: zone.slug,
          height,
          color: colorFor(value, min, max, metric),
          selected: zone.slug === selectedId ? 1 : 0,
          dim: dimIds.has(zone.slug) ? 1 : 0
        },
        geometry: { type: 'Polygon' as const, coordinates: [ring(zone.lng, zone.lat)] }
      };
    })
  };
}

export function AtlasMap({
  market,
  zones,
  metric,
  values,
  selectedId,
  dimIds,
  satellite,
  pitch3d,
  onSelect,
  onFail
}: {
  market: MarketId;
  zones: ZoneMedian[];
  metric: HeatMetric;
  values: Record<string, number>;
  selectedId: string;
  dimIds: string[];
  satellite: boolean;
  pitch3d: boolean;
  onSelect: (slug: string) => void;
  onFail: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;

  useEffect(() => {
    if (!ref.current) return;
    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container: ref.current,
        style: satellite ? SATELLITE_STYLE : STYLE_PLAN,
        bounds: marketBounds(market),
        maxBounds: marketMaxBounds(market),
        pitch: pitch3d ? 52 : 0,
        maxPitch: 60,
        attributionControl: { compact: true }
      });
    } catch {
      onFail();
      return;
    }
    mapRef.current = map;
    map.addControl(new NavigationControl({ showCompass: true }), 'top-right');
    map.on('error', (event) => {
      const message = String(event.error?.message ?? '').toLowerCase();
      if (message.includes('webgl')) onFail();
    });

    const paint = () => {
      const data = collection(zones, metric, values, selectedId, new Set(dimIds));
      const source = map.getSource('tivela-zones') as GeoJSONSource | undefined;
      if (source) {
        source.setData(data);
        return;
      }
      map.addSource('tivela-zones', { type: 'geojson', data });
      map.addLayer({
        id: 'tivela-zones-3d',
        type: 'fill-extrusion',
        source: 'tivela-zones',
        paint: {
          'fill-extrusion-color': ['get', 'color'],
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-opacity': ['case', ['==', ['get', 'dim'], 1], 0.28, 0.88],
          'fill-extrusion-vertical-gradient': true
        }
      });
      map.on('click', 'tivela-zones-3d', (event) => {
        const slug = event.features?.[0]?.properties?.slug;
        if (typeof slug === 'string') selectRef.current(slug);
      });
    };

    map.on('load', () => {
      paint();
      map.resize();
      map.fitBounds(marketBounds(market), { padding: 28, pitch: pitch3d ? 52 : 0, duration: 0 });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [market, satellite]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const source = map.getSource('tivela-zones') as GeoJSONSource | undefined;
    if (source) source.setData(collection(zones, metric, values, selectedId, new Set(dimIds)));
    map.easeTo({ pitch: pitch3d ? 52 : 0, duration: 500 });
  }, [zones, metric, values, selectedId, dimIds, pitch3d]);

  useEffect(() => {
    const map = mapRef.current;
    const zone = zones.find((item) => item.slug === selectedId);
    if (!map || !zone) return;
    map.easeTo({ center: [zone.lng, zone.lat], zoom: Math.max(map.getZoom(), 9.2), pitch: pitch3d ? 52 : 0, duration: 700 });
  }, [selectedId]);

  return <div ref={ref} className="tivela-atlas h-full min-h-[420px] w-full" />;
}
