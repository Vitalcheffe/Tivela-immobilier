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
  onSelect
}: {
  properties: Property[];
  activeSlug?: string | null;
  onSelect?: (slug: string) => void;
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
      map.invalidateSize();
    };

    const boot = () => {
      if (mapRef.current || el.clientHeight < 40 || el.clientWidth < 40) return;
      const map = L.map(el, {
        center: [27, 10],
        zoom: 4,
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: true,
        worldCopyJump: true
      });
      mapRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        subdomains: 'abc',
        maxZoom: 18
      }).addTo(map);
      setMapReady((n) => n + 1);
      window.setTimeout(() => fit(map), 60);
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
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current = [];

    const markers = properties.map((p) => {
      const converted = convertTo(p.base_price, p.currency);
      const rent = listingIntentOf(p) === 'rent';
      const priceLabel = `${pinLabel(converted, rent)}${rent ? '/m' : ''} ${code}`;
      const icon = L.divIcon({
        className: '',
        html: `<div class="tivela-pin ${activeRef.current === p.slug ? 'is-active' : ''}">${priceLabel}</div>`,
        iconSize: [92, 28],
        iconAnchor: [46, 14]
      });
      const marker = L.marker([p.lat, p.lng], { icon, title: p.slug }).addTo(map);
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
    markersRef.current = markers;

    if (markers.length > 0) {
      map.fitBounds(L.featureGroup(markers).getBounds().pad(0.25), { maxZoom: 11 });
    }
  }, [properties, convertTo, code, mapReady]);

  useEffect(() => {
    markersRef.current.forEach((marker) => {
      const pin = marker.getElement()?.querySelector('.tivela-pin');
      if (!pin) return;
      pin.classList.toggle('is-active', marker.options.title === activeSlug);
    });
  }, [activeSlug]);

  return <div ref={ref} className="h-full w-full min-h-[320px] z-0" aria-label="Carte des biens" />;
}
