'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatNumber, formatPercent } from '@/lib/currency';
import type { QuartierPoi } from '@/features/quartiers/poi';
import type { ProgrammeLocale } from '@/lib/programmes';
import type { CatalogueZone } from './types';
import { catalogueCopy } from './copy';
import { zoneNameOf } from '@/lib/market/zone-label';

const DAY_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const DAY_LABEL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const NIGHT = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const CITY_GPS: Record<string, [number, number]> = {
  casablanca: [33.5731, -7.5898],
  dubai: [25.2048, 55.2708],
  marrakech: [31.6295, -7.9811]
};

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (n: number) => (n * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export function VivreIci({
  locale,
  lat,
  lng,
  city,
  country,
  zone,
  pois,
  orientation
}: {
  locale: ProgrammeLocale;
  lat: number;
  lng: number;
  city: string;
  country: 'MA' | 'AE';
  zone: CatalogueZone | null;
  pois: QuartierPoi[];
  orientation?: string | null;
}) {
  const t = catalogueCopy(locale);
  const ref = useRef<HTMLDivElement>(null);
  const [night, setNight] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const cityKey = city.trim().toLowerCase();
    const start = CITY_GPS[cityKey] ?? [lat, lng];
    const map = L.map(ref.current, {
      zoomControl: true,
      attributionControl: true,
      maxBounds: country === 'MA' ? [[27.4, -13.4], [36.1, -0.9]] : [[22.6, 51.4], [26.5, 56.6]],
      maxBoundsViscosity: 0.85
    }).setView(start, 11);
    const layers = night
      ? [L.tileLayer(NIGHT, { attribution: 'Tiles &copy; Esri' })]
      : [L.tileLayer(DAY_BASE, { attribution: 'Tiles &copy; Esri' }), L.tileLayer(DAY_LABEL, { attribution: '' })];
    layers.forEach((layer) => layer.addTo(map));
    L.circleMarker([lat, lng], { radius: 8, color: '#111111', fillColor: '#111111', fillOpacity: 1 }).addTo(map);
    pois.slice(0, 12).forEach((poi) => {
      L.circleMarker([poi.lat, poi.lng], { radius: 5, color: '#5C5852', fillColor: '#FAF9F6', fillOpacity: 1 }).addTo(map);
    });
    const timer = window.setTimeout(() => map.flyTo([lat, lng], 15, { duration: 1.6 }), 400);
    return () => {
      window.clearTimeout(timer);
      map.remove();
    };
  }, [lat, lng, city, country, pois, night]);

  const story =
    zone == null
      ? null
      : locale === 'en'
        ? `${zoneNameOf(zone, locale)} trades around ${formatNumber(zone.medianPricePerSqm, locale)} ${zone.currency}/m²${zone.grossYieldPct ? `, with a ${formatPercent(zone.grossYieldPct, locale)} gross yield` : ''}${zone.source ? `. Source: ${zone.source}` : ''}.`
        : locale === 'ar'
          ? `${zoneNameOf(zone, locale)} حول ${formatNumber(zone.medianPricePerSqm, locale)} ${zone.currency}/م²${zone.grossYieldPct ? `، بمردود إجمالي ${formatPercent(zone.grossYieldPct, locale)}` : ''}${zone.source ? `. المصدر: ${zone.source}` : ''}.`
          : `${zoneNameOf(zone, locale)} se situe autour de ${formatNumber(zone.medianPricePerSqm, locale)} ${zone.currency}/m²${zone.grossYieldPct ? `, avec un rendement brut de ${formatPercent(zone.grossYieldPct, locale)}` : ''}${zone.source ? `. Source : ${zone.source}` : ''}.`;

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{t.liveHere}</h2>
        <button type="button" onClick={() => setNight((value) => !value)} className="min-h-11 rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
          {night ? t.day : t.night}
        </button>
      </div>
      {orientation ? (
        <p className="mt-2 text-sm text-[#5C5852]">
          {t.orientation} {orientation}
        </p>
      ) : null}
      <div ref={ref} className="mt-5 h-[420px] overflow-hidden rounded-[24px] border border-[#E7E3DC]" />
      {story ? <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5C5852]">{story}</p> : null}
      {pois.length > 0 ? (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {pois.slice(0, 8).map((poi) => (
            <li key={poi.id} className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm">
              <span className="font-semibold">{poi.name}</span>
              <span className="ms-2 text-[#5C5852]">
                {t.radius} {formatNumber(haversineKm(lat, lng, poi.lat, poi.lng), locale, 1)} km
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
