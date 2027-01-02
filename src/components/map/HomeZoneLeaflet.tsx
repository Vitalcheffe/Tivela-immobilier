'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './atlas.css';
import type { ZoneMedian } from '@/lib/data';
import type { Locale } from './atlas-geo';

/* ------------------------------------------------------------------ */
/* Carte des zones de l'accueil (Leaflet, légère). Cadrage sur les     */
/* zones elles-mêmes ; au zoom pays, de simples points, et l'étiquette  */
/* (nom + médiane) n'apparaît que lorsqu'on zoome — jamais de texte qui */
/* se chevauche. La carte ne bouge que si le visiteur la touche.        */
/* ------------------------------------------------------------------ */

const ESRI_LIGHT_BASE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const ESRI_LIGHT_REF = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

export function HomeZoneLeaflet({
  market,
  zones,
  locale,
  names,
  onSelect
}: {
  market: 'MA' | 'AE';
  zones: ZoneMedian[];
  locale: Locale;
  names: Record<string, string>;
  onSelect: (slug: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || zones.length === 0) return;
    const node = ref.current;
    const map = L.map(node, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, minZoom: 3 });
    L.tileLayer(ESRI_LIGHT_BASE, { attribution: 'Tiles © Esri', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    L.tileLayer(ESRI_LIGHT_REF, { attribution: '', maxZoom: 18, maxNativeZoom: 16 }).addTo(map);
    L.control.zoom({ position: 'topleft' }).addTo(map);

    const bounds = L.latLngBounds(zones.map((zone) => [zone.lat, zone.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 11 });
    // En dessous du niveau « ville », les étiquettes se chevauchent : on ne montre que des points.
    const detailZoom = 11;

    const markers = zones.map((zone) => {
      const icon = L.divIcon({
        className: '',
        html: `<button type="button" class="tivela-atlas-pill tivela-home-pill" aria-label="${names[zone.slug] ?? zone.slug}"><span class="tivela-atlas-pill-name">${names[zone.slug] ?? zone.slug}</span><span class="tivela-atlas-pill-value">${zone.medianPricePerSqm.toLocaleString(locale === 'ar' ? 'ar-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR')} ${zone.currency}</span></button>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
      });
      const marker = L.marker([zone.lat, zone.lng], { icon, title: names[zone.slug] ?? zone.slug, keyboard: true }).addTo(map);
      marker.on('click', () => onSelect(zone.slug));
      return marker;
    });

    const sync = () => {
      const detailed = map.getZoom() >= detailZoom;
      node.classList.toggle('is-detailed', detailed);
      node.classList.toggle('is-overview', !detailed);
    };
    map.on('zoomend', sync);
    sync();

    return () => {
      markers.forEach((marker) => marker.remove());
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market, zones, locale, names]);

  return <div ref={ref} className="tivela-home-map h-full w-full" />;
}
