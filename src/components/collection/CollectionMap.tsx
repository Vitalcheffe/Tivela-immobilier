'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocale } from 'next-intl';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { coverOf, listingIntentOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import {
  coordsOf,
  countryOfCity,
  formatGapPill,
  titleOf,
  valuationOf
} from './catalog';
import { COLLECTION_COPY, type CollectionCopy, type CollectionLocale } from './copy';

type HubCode = 'MA' | 'AE';
type Basemap = 'plan' | 'satellite';

// Carto raster Positron now watermarks "API KEY REQUIRED" without a key.
// Esri Light Gray Canvas is the live light architectural street basemap.
const PLAN_BASE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const PLAN_LABEL_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const SATELLITE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const PLAN_ATTRIBUTION = 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors';

const HUB_BOUNDS: Record<HubCode, L.LatLngBoundsExpression> = {
  MA: [
    [27.4, -13.4],
    [36.1, -0.9]
  ],
  AE: [
    [22.6, 51.4],
    [26.5, 56.6]
  ]
};

const HUB_CENTER: Record<HubCode, [number, number]> = {
  MA: [33.573, -7.62],
  AE: [25.118, 55.172]
};

const HUB_ZOOM: Record<HubCode, number> = {
  MA: 12,
  AE: 12
};

const MAP_CSS = `
.tivela-collection-map .leaflet-container{background:#FAF9F6;font-family:inherit}
.tivela-collection-map .leaflet-control-zoom{margin-bottom:18px;margin-left:12px}
.tivela-collection-map .leaflet-popup{margin-bottom:28px}
.tivela-collection-map .leaflet-control-zoom a{background:#FFFFFF;color:#111111;border-color:#E7E3DC}
.tivela-collection-map .leaflet-control-attribution{background:rgba(255,255,255,.92);color:#5C5852;font-size:10px}
.tivela-collection-map .leaflet-popup-content-wrapper{background:#FFFFFF;color:#111111;border:1px solid #E7E3DC;border-radius:16px;box-shadow:none;padding:0}
.tivela-collection-map .leaflet-popup-content{margin:0;width:248px!important}
.tivela-collection-map .leaflet-popup-tip{background:#FFFFFF;border:1px solid #E7E3DC;box-shadow:none}
.tivela-collection-map .leaflet-popup-close-button{color:#111111!important;padding:8px 10px 0 0}
.tivela-collection-map .leaflet-container a,.tivela-collection-map .leaflet-container a:hover{color:#111111!important}
.tivela-price-pill{display:inline-flex;align-items:center;justify-content:center;min-width:78px;height:28px;padding:0 9px;border-radius:999px;background:#FFFFFF;color:#111111;border:1px solid #111111;font-size:11px;font-weight:700;letter-spacing:-0.01em;white-space:nowrap;line-height:1;direction:ltr;unicode-bidi:isolate}
.tivela-price-pill.is-active,.tivela-price-pill:hover{background:#111111;color:#FFFFFF}
.tivela-map-popup{display:block;color:#111111!important;text-decoration:none}
.tivela-map-popup img{display:block;width:100%;height:124px;object-fit:cover;border-radius:15px 15px 0 0}
.tivela-map-popup-body{padding:10px 12px 12px;color:#111111}
.tivela-map-popup-price{font-size:15px;font-weight:700;letter-spacing:-0.02em;color:#111111}
.tivela-map-popup-title{margin-top:3px;font-size:13px;font-weight:600;line-height:1.35;color:#111111}
.tivela-map-popup-pill{display:inline-flex;margin-top:8px;border:1px solid #E7E3DC;border-radius:999px;padding:3px 8px;font-size:11px;font-weight:600;background:#FAF9F6;color:#111111}
.tivela-map-popup-link{display:inline-block;margin-top:8px;font-size:12px;font-weight:700;text-decoration:underline;color:#111111}
`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decimalSep(locale: CollectionLocale): string {
  return locale === 'en' ? '.' : ',';
}

export function formatMapPrice(amount: number, rent: boolean, locale: CollectionLocale, code: string): string {
  const sep = decimalSep(locale);
  if (rent) {
    if (amount >= 1000) {
      const thousands = amount / 1000;
      const label = thousands >= 10 ? String(Math.round(thousands)) : thousands.toFixed(1).replace('.', sep);
      return `${label} k ${code}`;
    }
    return `${Math.round(amount)} ${code}`;
  }
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace('.', sep)} M ${code}`;
  }
  if (amount >= 1000) {
    return `${Math.round(amount / 1000)} k ${code}`;
  }
  return `${Math.round(amount)} ${code}`;
}

function pinHtml(label: string, active: boolean): string {
  return `<div class="tivela-price-pill${active ? ' is-active' : ''}" dir="ltr">${escapeHtml(label)}</div>`;
}

function createBasemap(kind: Basemap): L.Layer {
  if (kind === 'satellite') {
    return L.tileLayer(SATELLITE_TILES, {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 19
    });
  }
  return L.layerGroup([
    L.tileLayer(PLAN_BASE_TILES, {
      attribution: PLAN_ATTRIBUTION,
      maxZoom: 16,
      maxNativeZoom: 16
    }),
    L.tileLayer(PLAN_LABEL_TILES, {
      maxZoom: 16,
      maxNativeZoom: 16,
      pane: 'overlayPane'
    })
  ]);
}

function pinIcon(label: string, active: boolean): L.DivIcon {
  const width = Math.max(86, Math.min(132, 18 + label.length * 7));
  return L.divIcon({
    className: '',
    html: pinHtml(label, active),
    iconSize: [width, 28],
    iconAnchor: [width / 2, 14],
    popupAnchor: [0, -16]
  });
}

function spreadCoord(lat: number, lng: number, index: number, total: number): [number, number] {
  if (total < 2) return [lat, lng];
  const angle = (index / total) * Math.PI * 2;
  const radius = 0.0024;
  return [lat + Math.sin(angle) * radius, lng + Math.cos(angle) * radius];
}

function popupHtml(
  property: Property,
  locale: CollectionLocale,
  copy: CollectionCopy,
  priceLabel: string,
  valuationLabel: string
): string {
  const title = escapeHtml(titleOf(property, locale));
  const photo = escapeHtml(coverOf(property));
  const href = `/${locale}/collection/${encodeURIComponent(property.slug)}`;
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  return `<a class="tivela-map-popup" href="${href}" dir="${dir}">
    <img src="${photo}" alt="${title}" />
    <div class="tivela-map-popup-body">
      <div class="tivela-map-popup-price">${escapeHtml(priceLabel)}</div>
      <div class="tivela-map-popup-title">${title}</div>
      <div class="tivela-map-popup-pill">${escapeHtml(valuationLabel)}</div>
      <div class="tivela-map-popup-link">${escapeHtml(copy.openListing)}</div>
    </div>
  </a>`;
}

function chipClass(active: boolean): string {
  return `rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-tight ${
    active ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white text-[#111111]'
  }`;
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
  const mapRef = useRef<L.Map | null>(null);
  const tilesRef = useRef<L.Layer | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectRef = useRef(onSelect);
  const onHoverRef = useRef(onHover);
  const onHubChangeRef = useRef(onHubChange);
  const [mapReady, setMapReady] = useState(0);
  const [basemap, setBasemap] = useState<Basemap>('plan');
  const { convertTo, code, rates, fmt } = useCurrency();
  onSelectRef.current = onSelect;
  onHoverRef.current = onHover;
  onHubChangeRef.current = onHubChange;
  const focus = hoverSlug || activeSlug;
  const focusRef = useRef(focus);
  focusRef.current = focus;
  const hubLocked = lockedHub || !onHubChange;

  const hubProperties = useMemo(
    () => properties.filter((property) => countryOfCity(property.city) === resolvedHub),
    [properties, resolvedHub]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const boot = () => {
      if (mapRef.current || el.clientHeight < 40 || el.clientWidth < 40) return;
      const map = L.map(el, {
        center: HUB_CENTER[resolvedHub],
        zoom: HUB_ZOOM[resolvedHub],
        zoomControl: false,
        attributionControl: !compact,
        scrollWheelZoom: false,
        worldCopyJump: false,
        maxBounds: HUB_BOUNDS[resolvedHub],
        maxBoundsViscosity: 1,
        minZoom: resolvedHub === 'MA' ? 5 : 6
      });
      mapRef.current = map;
      const tiles = createBasemap('plan').addTo(map);
      tilesRef.current = tiles;
      map.whenReady(() => {
        if (mapRef.current !== map) return;
        map.invalidateSize();
        setMapReady((n) => n + 1);
      });
    };

    boot();
    const markers = markersRef.current;
    const observer = new ResizeObserver(() => {
      if (!mapRef.current) boot();
      else mapRef.current.invalidateSize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      tilesRef.current = null;
      markers.clear();
    };
    // Map instance is created once; hub camera updates happen in a later effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    tilesRef.current?.remove();
    const tiles = createBasemap(basemap).addTo(map);
    tilesRef.current = tiles;
  }, [basemap, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    map.setMinZoom(resolvedHub === 'MA' ? 5 : 6);
    map.setMaxBounds([
      [-85, -180],
      [85, 180]
    ]);
    markersRef.current.forEach((marker) => map.removeLayer(marker));
    markersRef.current.clear();

    const local = hubProperties;
    local.forEach((property) => {
      const [baseLat, baseLng] = coordsOf(property);
      const siblings = local.filter((item) => {
        const [lat, lng] = coordsOf(item);
        return Math.abs(lat - baseLat) < 0.004 && Math.abs(lng - baseLng) < 0.004;
      });
      const spotIndex = siblings.findIndex((item) => item.id === property.id);
      const [lat, lng] = spreadCoord(baseLat, baseLng, Math.max(0, spotIndex), siblings.length);
      const converted = convertTo(property.base_price, property.currency);
      const rent = listingIntentOf(property) === 'rent';
      const label = formatMapPrice(converted, rent, locale, code);
      const valuation = valuationOf(property, locale, rates);
      const valuationLabel = formatGapPill(valuation, copy, rent, property.category === 'terrain');
      const priceLabel = `${fmt(property.base_price, property.currency)}${rent ? ` ${copy.perMonth}` : ''}`;
      const marker = L.marker([lat, lng], {
        icon: pinIcon(label, focusRef.current === property.slug),
        title: titleOf(property, locale),
        riseOnHover: true
      }).addTo(map);
      marker.bindPopup(popupHtml(property, locale, copy, priceLabel, valuationLabel), {
        closeButton: true,
        maxWidth: 260,
        className: 'tivela-collection-popup',
        autoPanPaddingTopLeft: [16, 64],
        autoPanPaddingBottomRight: [16, 56]
      });
      marker.on('click', () => {
        onSelectRef.current?.(property.slug);
        marker.openPopup();
      });
      marker.on('mouseover', () => onHoverRef.current?.(property.slug));
      marker.on('mouseout', () => onHoverRef.current?.(null));
      markersRef.current.set(property.slug, marker);
    });

    const markers = [...markersRef.current.values()];
    if (markers.length === 1) {
      map.setView(markers[0].getLatLng(), 14, { animate: false });
    } else {
      map.setView(HUB_CENTER[resolvedHub], HUB_ZOOM[resolvedHub], { animate: false });
    }
    map.setMaxBounds(HUB_BOUNDS[resolvedHub]);
  }, [hubProperties, convertTo, code, fmt, rates, mapReady, resolvedHub, locale, copy]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach((marker, slug) => {
      const property = hubProperties.find((item) => item.slug === slug);
      if (!property) return;
      const converted = convertTo(property.base_price, property.currency);
      const rent = listingIntentOf(property) === 'rent';
      const label = formatMapPrice(converted, rent, locale, code);
      marker.setIcon(pinIcon(label, focus === slug));
      marker.setZIndexOffset(focus === slug ? 800 : 0);
    });

    if (!focus) return;
    const property = properties.find((item) => item.slug === focus);
    if (!property) return;
    const propertyHub = countryOfCity(property.city);
    if (propertyHub !== resolvedHub) {
      onHubChangeRef.current?.(propertyHub);
      return;
    }
    const marker = markersRef.current.get(focus);
    if (!marker) return;
    const latLng = marker.getLatLng();
    const visible = map.getBounds().pad(-0.12).contains(latLng);
    if (!visible || map.getZoom() < 12) {
      map.flyTo(latLng, Math.max(map.getZoom(), 13), { duration: 0.7 });
    }
    if (activeSlug === focus) marker.openPopup();
  }, [focus, activeSlug, hubProperties, properties, convertTo, locale, code, resolvedHub]);

  function jumpHub(next: HubCode) {
    onHubChangeRef.current?.(next);
  }

  function zoomBy(delta: number) {
    const map = mapRef.current;
    if (!map) return;
    map.setZoom(map.getZoom() + delta);
  }

  return (
    <div className="tivela-collection-map relative h-full w-full" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <style>{MAP_CSS}</style>
      {showToolbar && !compact ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-wrap items-start justify-between gap-2 p-3">
          <div className="pointer-events-auto flex flex-wrap gap-1.5">
            {(!hubLocked || resolvedHub === 'MA') && (
              <button type="button" aria-pressed={resolvedHub === 'MA'} className={chipClass(resolvedHub === 'MA')} onClick={() => jumpHub('MA')}>
                {copy.mapHubMa}
              </button>
            )}
            {(!hubLocked || resolvedHub === 'AE') && (
              <button type="button" aria-pressed={resolvedHub === 'AE'} className={chipClass(resolvedHub === 'AE')} onClick={() => jumpHub('AE')}>
                {copy.mapHubAe}
              </button>
            )}
          </div>
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            <button type="button" aria-label={copy.mapZoomOut} className={chipClass(false)} onClick={() => zoomBy(-1)}>
              −
            </button>
            <button type="button" aria-label={copy.mapZoomIn} className={chipClass(false)} onClick={() => zoomBy(1)}>
              +
            </button>
            <button type="button" aria-pressed={basemap === 'plan'} className={chipClass(basemap === 'plan')} onClick={() => setBasemap('plan')}>
              {copy.mapPlan}
            </button>
            <button type="button" aria-pressed={basemap === 'satellite'} className={chipClass(basemap === 'satellite')} onClick={() => setBasemap('satellite')}>
              {copy.mapSatellite}
            </button>
          </div>
        </div>
      ) : null}
      <div
        ref={ref}
        className={`h-full w-full ${compact ? 'min-h-[180px]' : 'min-h-[280px]'}`}
        aria-label={copy.mapAria}
      />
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
    <section className="flex h-full min-h-[280px] flex-col overflow-hidden rounded-[20px] border border-[#E7E3DC] bg-[#FAF9F6]">
      <header className="flex items-center justify-between border-b border-[#E7E3DC] px-3 py-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#111111]">
          {cameraHub === 'MA' ? copy.mapMa : copy.mapAe}
        </p>
        <p className="text-[11px] text-[#5C5852]">{visibleCount}</p>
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
