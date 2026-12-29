'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { listingIntentOf } from '@/lib/property';
import type { Property } from '@/lib/types';

function pinLabel(amount: number, rent: boolean): string {
  if (rent) {
    if (amount >= 1000) return `${Math.round(amount / 1000)}k`;
    return String(Math.round(amount));
  }
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1000) return `${Math.round(amount / 1000)}k`;
  return String(Math.round(amount));
}

export function CollectionMap({
  properties,
  activeSlug,
  onSelect,
  compact = false,
  cluster = 'none'
}: {
  properties: Property[];
  activeSlug?: string | null;
  onSelect?: (slug: string) => void;
  compact?: boolean;
  cluster?: 'none' | 'city' | 'country';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const activeRef = useRef(activeSlug);
  const onSelectRef = useRef(onSelect);
  const [mapReady, setMapReady] = useState(0);
  const { convertTo, code } = useCurrency();
  activeRef.current = activeSlug;
  onSelectRef.current = onSelect;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fit = (map: L.Map) => {
      if (mapRef.current !== map) return;
      map.invalidateSize();
    };

    const boot = () => {
      if (mapRef.current || el.clientHeight < 40 || el.clientWidth < 40) return;
      const map = L.map(el, {
        center: [29, 20],
        zoom: 3,
        zoomControl: !compact,
        attributionControl: !compact,
        scrollWheelZoom: !compact,
        worldCopyJump: false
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
      window.setTimeout(() => {
        if (mapRef.current === map) fit(map);
      }, 60);
    };

    boot();
    const observer = new ResizeObserver(() => {
      if (!mapRef.current) boot();
      else fit(mapRef.current);
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [compact]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current = [];

    const cityCenter: Record<string, [number, number]> = {
      casablanca: [33.573, -7.59],
      marrakech: [31.63, -8.01],
      tanger: [35.76, -5.83],
      dubai: [25.12, 55.2]
    };

    const mode = compact ? 'country' : cluster;
    const markers = mode !== 'none'
      ? Object.entries(
          properties.reduce<Record<string, Property[]>>((acc, property) => {
            const cityLabel: Record<string, string> = { casablanca: 'Casablanca', marrakech: 'Marrakech', tanger: 'Tanger', dubai: 'Dubaï' };
            const key = mode === 'country' ? (property.city === 'dubai' ? 'Dubaï' : 'Maroc') : (cityLabel[property.city] ?? property.city);
            acc[key] = acc[key] ? [...acc[key], property] : [property];
            return acc;
          }, {})
        ).map(([label, items]) => {
          const lat = items.reduce((sum, item) => sum + item.lat, 0) / items.length;
          const lng = items.reduce((sum, item) => sum + item.lng, 0) / items.length;
          const icon = L.divIcon({
            className: '',
            html: `<div class="tivela-pin">${label} · ${items.length}</div>`,
            iconSize: [128, 28],
            iconAnchor: [64, 14]
          });
          return L.marker([lat, lng], { icon, title: label }).addTo(map);
        })
      : (() => {
          const groups = properties.reduce<Record<string, Property[]>>((acc, property) => {
            acc[property.city] = acc[property.city] ? [...acc[property.city], property] : [property];
            return acc;
          }, {});
          return properties.map((p) => {
            const siblings = groups[p.city];
            const sameSpot = siblings.filter((item) => Math.abs(item.lat - p.lat) < 0.03 && Math.abs(item.lng - p.lng) < 0.03);
            const spotIndex = sameSpot.findIndex((item) => item.id === p.id);
            const angle = sameSpot.length > 1 ? (spotIndex / sameSpot.length) * Math.PI * 2 : 0;
            const radius = sameSpot.length > 1 ? 0.02 : 0;
            const lat = (p.lat || cityCenter[p.city]?.[0] || 0) + Math.sin(angle) * radius;
            const lng = (p.lng || cityCenter[p.city]?.[1] || 0) + Math.cos(angle) * radius;
            const converted = convertTo(p.base_price, p.currency);
            const rent = listingIntentOf(p) === 'rent';
            const priceLabel = `${pinLabel(converted, rent)}${rent ? '/m' : ''} ${code}`;
            const icon = L.divIcon({
              className: '',
              html: `<div class="tivela-pin ${activeRef.current === p.slug ? 'is-active' : ''}">${priceLabel}</div>`,
              iconSize: [92, 28],
              iconAnchor: [46, 14]
            });
            const marker = L.marker([lat, lng], { icon, title: p.slug }).addTo(map);
            marker.on('click', () => {
              onSelectRef.current?.(p.slug);
            });
            marker.bindPopup(
              `<div style="min-width:200px">
          <p style="font-size:11px;color:#64748B;margin:0 0 4px">${p.city}</p>
          <a href="/fr/collection/${p.slug}" style="font-weight:700;color:#0F172A;text-decoration:none">${p.title_fr}</a>
        </div>`
            );
            return marker;
          });
        })();
    markersRef.current = markers;

    if (markers.length > 0) {
      const bounds = L.featureGroup(markers).getBounds().pad(0.28);
      const apply = () => {
        if (mapRef.current !== map) return;
        map.invalidateSize();
        map.fitBounds(bounds, { maxZoom: compact ? 5 : 12, animate: false, padding: [24, 24] });
      };
      apply();
      const timer = window.setTimeout(apply, 120);
      return () => window.clearTimeout(timer);
    }
  }, [properties, convertTo, code, mapReady, compact, cluster]);

  useEffect(() => {
    markersRef.current.forEach((marker) => {
      const pin = marker.getElement()?.querySelector('.tivela-pin');
      if (!pin) return;
      pin.classList.toggle('is-active', marker.options.title === activeSlug);
    });
  }, [activeSlug]);

  return <div ref={ref} className={`h-full w-full z-0 ${compact ? 'min-h-[180px]' : 'min-h-[320px]'}`} aria-label="Carte des biens" />;
}
