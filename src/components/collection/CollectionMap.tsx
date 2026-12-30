'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl';

setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');
import 'maplibre-gl/dist/maplibre-gl.css';
import { useLocale } from 'next-intl';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { coverOf, listingIntentOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import { coordsOf, countryOfCity, titleOf } from './catalog';
import { COLLECTION_COPY, type CollectionCopy, type CollectionLocale } from './copy';
import { catalogZones } from '@/components/map/atlas-catalog';
import { marketBounds, marketMaxBounds } from '@/components/map/atlas-geo';
import '@/components/map/atlas.css';

type HubCode = 'MA' | 'AE';

const STYLE_PLAN = 'https://tiles.openfreemap.org/styles/positron';

export function formatMapPrice(amount: number, rent: boolean, locale: CollectionLocale, code: string): string {
  const sep = locale === 'en' ? '.' : ',';
  if (rent) {
    if (amount >= 1000) {
      const thousands = amount / 1000;
      const label = thousands >= 10 ? String(Math.round(thousands)) : thousands.toFixed(1).replace('.', sep);
      return `${label} k ${code}`;
    }
    return `${Math.round(amount)} ${code}`;
  }
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1).replace('.', sep)} M ${code}`;
  if (amount >= 1000) return `${Math.round(amount / 1000)} k ${code}`;
  return `${Math.round(amount)} ${code}`;
}

function pin(label: string, thumb: string | null, active: boolean, zone = false): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `tivela-atlas-pin${zone ? ' is-zone' : ''}${active ? ' is-active' : ''}`;
  button.innerHTML = `<span class="tivela-atlas-pin-card">${thumb ? `<img src="${thumb}" alt="" />` : ''}<span>${label}</span></span><span class="tivela-atlas-pin-stem"></span>`;
  return button;
}

export function CollectionMap({
  properties,
  hub,
  activeSlug,
  hoverSlug,
  onSelect,
  onHover,
  compact = false,
  copy: copyProp,
  locale: localeProp,
  showToolbar = true,
  lockedHub = false,
  onHubChange
}: {
  properties: Property[];
  hub?: HubCode;
  activeSlug?: string | null;
  hoverSlug?: string | null;
  onSelect?: (slug: string) => void;
  onHover?: (slug: string | null) => void;
  compact?: boolean;
  cluster?: 'none' | 'city' | 'country';
  copy?: CollectionCopy;
  locale?: CollectionLocale;
  showToolbar?: boolean;
  lockedHub?: boolean;
  onHubChange?: (hub: HubCode) => void;
}) {
  const detectedLocale = useLocale();
  const locale = (localeProp ?? (detectedLocale === 'en' || detectedLocale === 'ar' ? detectedLocale : 'fr')) as CollectionLocale;
  const copy = copyProp ?? COLLECTION_COPY[locale];
  const resolvedHub: HubCode = hub ?? (properties[0] ? countryOfCity(properties[0].city) : 'MA');
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const [ready, setReady] = useState(0);
  const { convertTo, code } = useCurrency();
  const focus = hoverSlug || activeSlug;
  const hubLocked = lockedHub || !onHubChange;
  const hubProperties = useMemo(
    () => properties.filter((property) => countryOfCity(property.city) === resolvedHub),
    [properties, resolvedHub]
  );
  const zones = useMemo(() => catalogZones().filter((zone) => zone.market === resolvedHub), [resolvedHub]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const map = new MapLibreMap({
      container: el,
      style: STYLE_PLAN,
      bounds: marketBounds(resolvedHub),
      maxBounds: marketMaxBounds(resolvedHub),
      minZoom: resolvedHub === 'MA' ? 5 : 6,
      attributionControl: compact ? false : { compact: true },
      cooperativeGestures: compact
    });
    if (!compact) map.addControl(new NavigationControl({ showCompass: false }), 'bottom-right');
    map.on('load', () => setReady((n) => n + 1));
    mapRef.current = map;
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      markersRef.current.forEach((marker) => marker.remove());
      map.remove();
      mapRef.current = null;
    };
  }, [compact, resolvedHub]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    if (!hubProperties.length) {
      zones.forEach((zone) => {
        const el = pin(String(Math.round(zone.medianMadSqm / 1000)) + 'k', null, false, true);
        el.title = zone.name[locale];
        markersRef.current.push(new Marker({ element: el, anchor: 'bottom' }).setLngLat([zone.lng, zone.lat]).addTo(map));
      });
    }

    hubProperties.forEach((property) => {
      const [lat, lng] = coordsOf(property);
      const converted = convertTo(property.base_price, property.currency);
      const rent = listingIntentOf(property) === 'rent';
      const el = pin(formatMapPrice(converted, rent, locale, code), coverOf(property), focus === property.slug);
      el.title = titleOf(property, locale);
      el.addEventListener('click', (event) => {
        event.stopPropagation();
        onSelect?.(property.slug);
      });
      el.addEventListener('mouseenter', () => onHover?.(property.slug));
      el.addEventListener('mouseleave', () => onHover?.(null));
      markersRef.current.push(new Marker({ element: el, anchor: 'bottom' }).setLngLat([lng, lat]).addTo(map));
    });

    if (hubProperties.length === 1) {
      const [lat, lng] = coordsOf(hubProperties[0]);
      map.flyTo({ center: [lng, lat], zoom: 14, duration: 700 });
    } else {
      map.fitBounds(marketBounds(resolvedHub), { padding: 36, duration: 600, maxZoom: 11 });
    }
  }, [hubProperties, zones, ready, resolvedHub, locale, convertTo, code, focus, onSelect, onHover]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focus) return;
    const property = properties.find((item) => item.slug === focus);
    if (!property) return;
    const next = countryOfCity(property.city);
    if (next !== resolvedHub) {
      onHubChange?.(next);
      return;
    }
    const [lat, lng] = coordsOf(property);
    map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 13), duration: 700 });
  }, [focus, properties, resolvedHub, onHubChange]);

  return (
    <div className="tivela-atlas relative h-full w-full" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {showToolbar && !compact ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3">
          <div className="pointer-events-auto flex gap-1.5">
            {(!hubLocked || resolvedHub === 'MA') && (
              <button type="button" className={`min-h-11 rounded-full px-3 text-xs font-semibold ${resolvedHub === 'MA' ? 'bg-[#111114] text-white' : 'bg-white'}`} onClick={() => onHubChange?.('MA')}>
                {copy.mapHubMa}
              </button>
            )}
            {(!hubLocked || resolvedHub === 'AE') && (
              <button type="button" className={`min-h-11 rounded-full px-3 text-xs font-semibold ${resolvedHub === 'AE' ? 'bg-[#111114] text-white' : 'bg-white'}`} onClick={() => onHubChange?.('AE')}>
                {copy.mapHubAe}
              </button>
            )}
          </div>
        </div>
      ) : null}
      <div ref={ref} className={`h-full w-full ${compact ? 'min-h-[180px]' : 'min-h-[280px]'}`} aria-label={copy.mapAria} />
    </div>
  );
}

export function CollectionHubMaps({
  properties,
  hub,
  copy,
  locale,
  activeSlug,
  hoverSlug,
  onSelect,
  onHover
}: {
  properties: Property[];
  hub: 'all' | 'ma' | 'ae';
  copy: CollectionCopy;
  locale?: CollectionLocale;
  activeSlug?: string | null;
  hoverSlug?: string | null;
  onSelect?: (slug: string) => void;
  onHover?: (slug: string | null) => void;
}) {
  const detectedLocale = useLocale();
  const resolvedLocale = (locale ?? (detectedLocale === 'en' || detectedLocale === 'ar' ? detectedLocale : 'fr')) as CollectionLocale;
  const lockedHub = hub === 'ma' || hub === 'ae';
  const [cameraHub, setCameraHub] = useState<HubCode>(hub === 'ae' ? 'AE' : 'MA');

  useEffect(() => {
    if (hub === 'ma') setCameraHub('MA');
    else if (hub === 'ae') setCameraHub('AE');
  }, [hub]);

  useEffect(() => {
    const focus = hoverSlug || activeSlug;
    if (!focus) return;
    const property = properties.find((item) => item.slug === focus);
    if (!property) return;
    const next = countryOfCity(property.city);
    if (lockedHub && ((hub === 'ma' && next !== 'MA') || (hub === 'ae' && next !== 'AE'))) return;
    setCameraHub(next);
  }, [hoverSlug, activeSlug, properties, lockedHub, hub]);

  const visibleCount = properties.filter((property) => countryOfCity(property.city) === cameraHub).length;

  return (
    <section className="flex h-full min-h-[280px] flex-col overflow-hidden rounded-[20px] border border-white/70 bg-[#eef1f5]">
      <header className="flex items-center justify-between border-b border-white/60 px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111114]">{cameraHub === 'MA' ? copy.mapMa : copy.mapAe}</p>
        <p className="text-[11px] text-[#5c6370]">{visibleCount}</p>
      </header>
      <div className="min-h-0 flex-1">
        <CollectionMap
          properties={properties}
          hub={cameraHub}
          activeSlug={activeSlug}
          hoverSlug={hoverSlug}
          onSelect={onSelect}
          onHover={onHover}
          copy={copy}
          locale={resolvedLocale}
          lockedHub={lockedHub}
          onHubChange={lockedHub ? undefined : setCameraHub}
        />
      </div>
    </section>
  );
}
