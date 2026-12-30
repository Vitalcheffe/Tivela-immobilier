'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { mapFocus, resolveZoneBand, type PropertyLocale } from './dossier-math';
import { propertyCopy } from './copy';
import type { Property } from '@/lib/types';

/** Esri Light Gray Canvas — keyless architectural plan. Carto Positron public tiles now watermark “API KEY REQUIRED”. */
const PLAN_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const PLAN_LABELS = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const SATELLITE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

function pinHtml(): string {
  return `<div style="display:flex;flex-direction:column;align-items:center;filter:none">
    <div style="width:18px;height:18px;border:1.5px solid #111111;background:#FAF9F6;transform:rotate(45deg);box-shadow:0 0 0 4px rgba(250,249,246,0.92)"></div>
    <div style="width:1.5px;height:14px;background:#111111;margin-top:-2px"></div>
  </div>`;
}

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
  const mapRef = useRef<L.Map | null>(null);
  const planRef = useRef<L.LayerGroup | null>(null);
  const satRef = useRef<L.TileLayer | null>(null);
  const overlayRef = useRef<L.LayerGroup | null>(null);
  const [mode, setMode] = useState<'plan' | 'satellite'>('plan');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const boot = () => {
      if (mapRef.current || el.clientHeight < 40 || el.clientWidth < 40) return;
      const map = L.map(el, {
        center: [focus.lat, focus.lng],
        zoom: focus.discreet ? 14 : 15,
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: false,
        worldCopyJump: false,
        minZoom: 11,
        maxZoom: 18
      });
      mapRef.current = map;
      const plan = L.layerGroup([
        L.tileLayer(PLAN_BASE, {
          attribution: 'Tiles &copy; Esri',
          maxNativeZoom: 16,
          maxZoom: 18
        }),
        L.tileLayer(PLAN_LABELS, {
          attribution: 'Tiles &copy; Esri',
          maxNativeZoom: 16,
          maxZoom: 18
        })
      ]);
      const satellite = L.tileLayer(SATELLITE_TILES, {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19
      });
      planRef.current = plan;
      satRef.current = satellite;
      plan.addTo(map);
      const overlay = L.layerGroup().addTo(map);
      overlayRef.current = overlay;
      map.whenReady(() => {
        if (mapRef.current !== map) return;
        map.invalidateSize();
        setReady(true);
      });
    };

    boot();
    const observer = new ResizeObserver(() => {
      if (!mapRef.current) boot();
      else mapRef.current.invalidateSize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      planRef.current = null;
      satRef.current = null;
      overlayRef.current = null;
    };
  }, [focus.lat, focus.lng, focus.discreet]);

  useEffect(() => {
    const map = mapRef.current;
    const plan = planRef.current;
    const satellite = satRef.current;
    if (!map || !plan || !satellite) return;
    if (mode === 'satellite') {
      if (map.hasLayer(plan)) map.removeLayer(plan);
      if (!map.hasLayer(satellite)) satellite.addTo(map);
    } else {
      if (map.hasLayer(satellite)) map.removeLayer(satellite);
      if (!map.hasLayer(plan)) plan.addTo(map);
    }
    map.invalidateSize();
  }, [mode, ready]);

  useEffect(() => {
    const map = mapRef.current;
    const overlay = overlayRef.current;
    if (!map || !overlay || !ready) return;
    overlay.clearLayers();
    L.circle([focus.lat, focus.lng], {
      radius: focus.radiusM,
      color: '#111111',
      weight: 1,
      opacity: 0.45,
      fillColor: '#E7E3DC',
      fillOpacity: 0.28
    }).addTo(overlay);
    const icon = L.divIcon({
      className: '',
      html: pinHtml(),
      iconSize: [18, 34],
      iconAnchor: [9, 32]
    });
    L.marker([focus.lat, focus.lng], { icon, keyboard: false, title: property.slug }).addTo(overlay);
    map.setView([focus.lat, focus.lng], focus.discreet ? 14 : 15, { animate: false });
  }, [focus.lat, focus.lng, focus.radiusM, focus.discreet, property.slug, ready]);

  return (
    <div className="overflow-hidden border border-[#E7E3DC] bg-[#FAF9F6]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DC] px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.gps}</p>
          <p className="mt-1 text-sm tabular-nums text-[#111111]" dir="ltr">
            {focus.lat.toFixed(4)} · {focus.lng.toFixed(4)}
          </p>
        </div>
        <div className="inline-flex border border-[#E7E3DC] bg-white" role="group" aria-label={`${copy.plan} / ${copy.satellite}`}>
          <button
            type="button"
            onClick={() => setMode('plan')}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${mode === 'plan' ? 'bg-[#111111] text-white' : 'bg-white text-[#111111]'}`}
          >
            {copy.plan}
          </button>
          <button
            type="button"
            onClick={() => setMode('satellite')}
            className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${mode === 'satellite' ? 'bg-[#111111] text-white' : 'bg-white text-[#111111]'}`}
          >
            {copy.satellite}
          </button>
        </div>
      </div>
      <div className="h-[320px] w-full md:h-[440px]">
        <div ref={ref} className="h-full w-full" style={{ minHeight: 320, background: '#FAF9F6' }} aria-label={copy.mapTitle} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E3DC] px-4 py-3 text-xs text-[#5C5852]">
        <span>
          {copy.radius} · <span dir="ltr">{focus.radiusM} m</span>
        </span>
        {focus.discreet ? <span>{copy.discreet}</span> : null}
      </div>
    </div>
  );
}
