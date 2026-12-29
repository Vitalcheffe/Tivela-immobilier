'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Property } from '@/lib/types';

/** Carte interactive dark luxury (Leaflet, tiles filtrées CSS) synchronisée avec la collection. */
export function CollectionMap({ properties }: { properties: Property[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;

    const map = L.map(ref.current, {
      center: [27, 10],
      zoom: 4,
      zoomControl: true,
      attributionControl: true,
      scrollWheelZoom: true,
      worldCopyJump: true
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Nettoie la couche marqueurs précédente
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) map.removeLayer(layer);
    });

    const markers = properties.map((p) => {
      const priceLabel = `${Math.round(p.base_price / 1_000_000)}M ${p.currency}`;
      const icon = L.divIcon({
        className: '',
        html: `<div class="tivela-marker"><span class="tivela-marker-ring"></span></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });
      const marker = L.marker([p.lat, p.lng], { icon, title: p.title_fr }).addTo(map);
      marker.bindPopup(
        `<div style="min-width:210px">
          <p style="font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#6E6A63;margin-bottom:4px">${p.city}</p>
          <a href="/collection/${p.slug}" style="font-family:Georgia,serif;font-size:16px;color:#F6F4EF;text-decoration:none">${p.title_fr}</a>
          <p style="margin-top:6px;font-size:13px;color:#B89B5E;font-variant-numeric:tabular-nums">${priceLabel} · ${p.surface_min}–${p.surface_max} m² · ${p.estimated_yield}%</p>
        </div>`
      );
      return marker;
    });

    if (markers.length > 0) {
      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.25), { maxZoom: 11 });
    }
  }, [properties]);

  return <div ref={ref} className="h-full w-full z-0" aria-label="Carte de la collection" />;
}
