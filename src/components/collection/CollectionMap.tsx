'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { listingIntentOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import { countryOfCity } from './catalog';
import type { CollectionCopy } from './copy';

const HUB_BOUNDS: Record<'MA' | 'AE', L.LatLngBoundsExpression> = {
  MA: [
    [27.4, -13.4],
    [36.1, -0.9]
  ],
  AE: [
    [22.6, 51.4],
    [26.5, 56.6]
  ]
};

const HUB_CENTER: Record<'MA' | 'AE', [number, number]> = {
  MA: [32.4, -7.4],
  AE: [24.8, 54.8]
};

function pinLabel(amount: number, rent: boolean): string {
  if (rent) {
    if (amount >= 1000) return `${Math.round(amount / 1000)}k`;
    return String(Math.round(amount));
  }
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1000) return `${Math.round(amount / 1000)}k`;
  return String(Math.round(amount));
}

function pinHtml(label: string, active: boolean): string {
  const bg = active ? '#111111' : '#FFFFFF';
  const fg = active ? '#FFFFFF' : '#111111';
  return `<div style="display:inline-flex;align-items:center;justify-content:center;min-width:72px;height:28px;padding:0 8px;border-radius:999px;background:${bg};color:${fg};font-size:11px;font-weight:700;letter-spacing:-0.01em;border:1px solid #111111;white-space:nowrap">${label}</div>`;
}

export function CollectionMap({
  properties,
  hub,
  activeSlug,
  hoverSlug,
  onSelect,
  onHover,
  compact = false
}: {
  properties: Property[];
  hub?: 'MA' | 'AE';
  activeSlug?: string | null;
  hoverSlug?: string | null;
  onSelect?: (slug: string) => void;
  onHover?: (slug: string | null) => void;
  compact?: boolean;
  cluster?: 'none' | 'city' | 'country';
}) {
  const resolvedHub: 'MA' | 'AE' = hub ?? (properties[0] ? countryOfCity(properties[0].city) : 'MA');
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const onSelectRef = useRef(onSelect);
  const onHoverRef = useRef(onHover);
  const [mapReady, setMapReady] = useState(0);
  const { convertTo, code } = useCurrency();
  onSelectRef.current = onSelect;
  onHoverRef.current = onHover;
  const focus = hoverSlug || activeSlug;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const boot = () => {
      if (mapRef.current || el.clientHeight < 40 || el.clientWidth < 40) return;
      const map = L.map(el, {
        center: HUB_CENTER[resolvedHub],
        zoom: resolvedHub === 'MA' ? 6 : 7,
        zoomControl: !compact,
        attributionControl: !compact,
        scrollWheelZoom: false,
        worldCopyJump: false,
        maxBounds: HUB_BOUNDS[resolvedHub],
        maxBoundsViscosity: 1,
        minZoom: resolvedHub === 'MA' ? 5 : 6
      });
      mapRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        subdomains: 'abc',
        maxZoom: 18
      }).addTo(map);
      map.whenReady(() => {
        if (mapRef.current !== map) return;
        map.invalidateSize();
        setMapReady((n) => n + 1);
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
    };
  }, [resolvedHub, compact]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    markersRef.current.forEach((marker) => map.removeLayer(marker));
    markersRef.current = [];

    const local = properties.filter((property) => countryOfCity(property.city) === resolvedHub);
    const markers = local.map((property) => {
      const siblings = local.filter((item) => Math.abs(item.lat - property.lat) < 0.04 && Math.abs(item.lng - property.lng) < 0.04);
      const spotIndex = siblings.findIndex((item) => item.id === property.id);
      const angle = siblings.length > 1 ? (spotIndex / siblings.length) * Math.PI * 2 : 0;
      const radius = siblings.length > 1 ? 0.042 : 0;
      const lat = property.lat + Math.sin(angle) * radius;
      const lng = property.lng + Math.cos(angle) * radius;
      const converted = convertTo(property.base_price, property.currency);
      const rent = listingIntentOf(property) === 'rent';
      const label = `${pinLabel(converted, rent)}${rent ? '/m' : ''} ${code}`;
      const icon = L.divIcon({
        className: '',
        html: pinHtml(label, focus === property.slug),
        iconSize: [92, 28],
        iconAnchor: [46, 14]
      });
      const marker = L.marker([lat, lng], { icon, title: property.slug }).addTo(map);
      marker.on('click', () => onSelectRef.current?.(property.slug));
      marker.on('mouseover', () => onHoverRef.current?.(property.slug));
      marker.on('mouseout', () => onHoverRef.current?.(null));
      return marker;
    });
    markersRef.current = markers;

    if (markers.length > 0) {
      const bounds = L.featureGroup(markers).getBounds().pad(0.35);
      map.fitBounds(bounds, { maxZoom: 11, animate: false, padding: [36, 36] });
    } else {
      map.fitBounds(HUB_BOUNDS[resolvedHub], { animate: false, padding: [16, 16] });
    }
  }, [properties, convertTo, code, mapReady, resolvedHub, focus]);

  return <div ref={ref} className={`h-full w-full ${compact ? 'min-h-[180px]' : 'min-h-[280px]'}`} aria-label={resolvedHub === 'MA' ? 'Maroc' : 'UAE'} />;
}

export function CollectionHubMaps({
  properties,
  hub,
  copy,
  activeSlug,
  hoverSlug,
  onSelect,
  onHover
}: {
  properties: Property[];
  hub: 'all' | 'ma' | 'ae';
  copy: CollectionCopy;
  activeSlug?: string | null;
  hoverSlug?: string | null;
  onSelect?: (slug: string) => void;
  onHover?: (slug: string | null) => void;
}) {
  const showMa = hub !== 'ae';
  const showAe = hub !== 'ma';

  return (
    <div className={`grid h-full gap-3 ${showMa && showAe ? 'grid-rows-2' : 'grid-rows-1'}`}>
      {showMa ? (
        <section className="flex min-h-[240px] flex-col overflow-hidden rounded-[20px] border border-[#E7E3DC] bg-[#FAF9F6]">
          <header className="flex items-center justify-between border-b border-[#E7E3DC] px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111]">{copy.mapMa}</p>
            <p className="text-[11px] text-[#5C5852]">{properties.filter((p) => countryOfCity(p.city) === 'MA').length}</p>
          </header>
          <div className="min-h-0 flex-1">
            <CollectionMap
              properties={properties}
              hub="MA"
              activeSlug={activeSlug}
              hoverSlug={hoverSlug}
              onSelect={onSelect}
              onHover={onHover}
            />
          </div>
        </section>
      ) : null}
      {showAe ? (
        <section className="flex min-h-[240px] flex-col overflow-hidden rounded-[20px] border border-[#E7E3DC] bg-[#FAF9F6]">
          <header className="flex items-center justify-between border-b border-[#E7E3DC] px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111]">{copy.mapAe}</p>
            <p className="text-[11px] text-[#5C5852]">{properties.filter((p) => countryOfCity(p.city) === 'AE').length}</p>
          </header>
          <div className="min-h-0 flex-1">
            <CollectionMap
              properties={properties}
              hub="AE"
              activeSlug={activeSlug}
              hoverSlug={hoverSlug}
              onSelect={onSelect}
              onHover={onHover}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
