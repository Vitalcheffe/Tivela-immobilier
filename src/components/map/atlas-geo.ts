export type MarketId = 'MA' | 'AE';
export type HubId = MarketId | 'compare';
export type UaeEmirateId =
  | 'dubai'
  | 'abu-dhabi'
  | 'sharjah'
  | 'ajman'
  | 'umm-al-quwain'
  | 'ras-al-khaimah'
  | 'fujairah';

export type LngLatBounds = [[number, number], [number, number]];
export type Locale = 'fr' | 'en' | 'ar';

export interface PlaceCamera {
  id: string;
  market: MarketId;
  kind: 'city' | 'emirate' | 'country';
  label: Record<Locale, string>;
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
}

/** Full Moroccan territory, including the southern provinces down to Lagouira. */
export const MOROCCO_BOUNDS: LngLatBounds = [
  [-17.35, 20.55],
  [-0.85, 36.08]
];

export const MOROCCO_MAX_BOUNDS: LngLatBounds = [
  [-18.2, 19.9],
  [-0.2, 36.45]
];

export const UAE_BOUNDS: LngLatBounds = [
  [51.45, 22.55],
  [56.55, 26.2]
];

export const UAE_MAX_BOUNDS: LngLatBounds = [
  [51.15, 22.35],
  [56.75, 26.35]
];

export const COUNTRY_CAMERA: Record<MarketId, PlaceCamera> = {
  MA: {
    id: 'all',
    market: 'MA',
    kind: 'country',
    label: { fr: 'Tout le Maroc', en: 'Whole Morocco', ar: 'كل المغرب' },
    center: [-7.6, 28.6],
    zoom: 5.35,
    pitch: 28,
    bearing: -8
  },
  AE: {
    id: 'all',
    market: 'AE',
    kind: 'country',
    label: { fr: 'Tous les Émirats', en: 'All emirates', ar: 'كل الإمارات' },
    center: [54.3, 24.35],
    zoom: 6.85,
    pitch: 32,
    bearing: -12
  }
};

export const CITY_CAMERAS: PlaceCamera[] = [
  { id: 'casablanca', market: 'MA', kind: 'city', label: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' }, center: [-7.632, 33.578], zoom: 15.45, pitch: 58, bearing: -22 },
  { id: 'mohammedia', market: 'MA', kind: 'city', label: { fr: 'Mohammedia', en: 'Mohammedia', ar: 'المحمدية' }, center: [-7.383, 33.695], zoom: 14.6, pitch: 54, bearing: -16 },
  { id: 'rabat', market: 'MA', kind: 'city', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' }, center: [-6.849, 33.99], zoom: 14.8, pitch: 56, bearing: -18 },
  { id: 'kenitra', market: 'MA', kind: 'city', label: { fr: 'Kénitra', en: 'Kenitra', ar: 'القنيطرة' }, center: [-6.58, 34.261], zoom: 14.2, pitch: 52, bearing: -12 },
  { id: 'marrakech', market: 'MA', kind: 'city', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' }, center: [-8.008, 31.628], zoom: 14.9, pitch: 56, bearing: -20 },
  { id: 'tanger', market: 'MA', kind: 'city', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' }, center: [-5.81, 35.772], zoom: 14.7, pitch: 54, bearing: -14 },
  { id: 'agadir', market: 'MA', kind: 'city', label: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' }, center: [-9.598, 30.412], zoom: 14.6, pitch: 54, bearing: -18 },
  { id: 'el-jadida', market: 'MA', kind: 'city', label: { fr: 'El Jadida', en: 'El Jadida', ar: 'الجديدة' }, center: [-8.506, 33.254], zoom: 14.2, pitch: 50, bearing: -10 },
  { id: 'fes', market: 'MA', kind: 'city', label: { fr: 'Fès', en: 'Fes', ar: 'فاس' }, center: [-5.0, 34.033], zoom: 14.2, pitch: 52, bearing: -12 },
  { id: 'meknes', market: 'MA', kind: 'city', label: { fr: 'Meknès', en: 'Meknes', ar: 'مكناس' }, center: [-5.547, 33.895], zoom: 14.2, pitch: 52, bearing: -12 },
  { id: 'oujda', market: 'MA', kind: 'city', label: { fr: 'Oujda', en: 'Oujda', ar: 'وجدة' }, center: [-1.908, 34.681], zoom: 14.1, pitch: 50, bearing: -10 },
  { id: 'dubai', market: 'AE', kind: 'emirate', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' }, center: [55.274, 25.197], zoom: 15.55, pitch: 60, bearing: -28 },
  { id: 'abu-dhabi', market: 'AE', kind: 'emirate', label: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' }, center: [54.377, 24.454], zoom: 14.4, pitch: 56, bearing: -18 },
  { id: 'sharjah', market: 'AE', kind: 'emirate', label: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' }, center: [55.4, 25.346], zoom: 13.8, pitch: 52, bearing: -14 },
  { id: 'ajman', market: 'AE', kind: 'emirate', label: { fr: 'Ajman', en: 'Ajman', ar: 'عجمان' }, center: [55.479, 25.411], zoom: 13.6, pitch: 50, bearing: -12 },
  { id: 'umm-al-quwain', market: 'AE', kind: 'emirate', label: { fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين' }, center: [55.656, 25.565], zoom: 13.2, pitch: 48, bearing: -10 },
  { id: 'ras-al-khaimah', market: 'AE', kind: 'emirate', label: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' }, center: [55.943, 25.79], zoom: 13.2, pitch: 50, bearing: -12 },
  { id: 'fujairah', market: 'AE', kind: 'emirate', label: { fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة' }, center: [56.341, 25.129], zoom: 13.2, pitch: 50, bearing: -12 }
];

export const UAE_EMIRATES = CITY_CAMERAS.filter((place) => place.market === 'AE');

export function marketBounds(market: MarketId): LngLatBounds {
  return market === 'AE' ? UAE_BOUNDS : MOROCCO_BOUNDS;
}

export function marketMaxBounds(market: MarketId): LngLatBounds {
  return market === 'AE' ? UAE_MAX_BOUNDS : MOROCCO_MAX_BOUNDS;
}

export function placeCamera(id: string | null | undefined, market: MarketId): PlaceCamera {
  if (!id || id === 'all') return COUNTRY_CAMERA[market];
  return CITY_CAMERAS.find((place) => place.id === id && place.market === market) ?? COUNTRY_CAMERA[market];
}

export function defaultPlace(market: MarketId): string {
  return market === 'AE' ? 'dubai' : 'casablanca';
}

export function parseHub(value: string | undefined): HubId {
  const raw = (value ?? '').toLowerCase();
  if (raw === 'ae' || raw === 'uae') return 'AE';
  if (raw === 'compare' || raw === 'both') return 'compare';
  return 'MA';
}

export function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function boundsFromPoints(points: Array<{ lat: number; lng: number }>, pad = 0.018): LngLatBounds | null {
  if (!points.length) return null;
  let minLng = points[0].lng;
  let maxLng = points[0].lng;
  let minLat = points[0].lat;
  let maxLat = points[0].lat;
  for (const point of points) {
    minLng = Math.min(minLng, point.lng);
    maxLng = Math.max(maxLng, point.lng);
    minLat = Math.min(minLat, point.lat);
    maxLat = Math.max(maxLat, point.lat);
  }
  if (maxLng - minLng < pad * 2) {
    minLng -= pad;
    maxLng += pad;
  }
  if (maxLat - minLat < pad * 2) {
    minLat -= pad;
    maxLat += pad;
  }
  return [
    [minLng - pad, minLat - pad],
    [maxLng + pad, maxLat + pad]
  ];
}
