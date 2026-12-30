import type { Localized } from './zones';

export type MarketId = 'MA' | 'AE';
export type UaeEmirateId =
  | 'dubai'
  | 'abu-dhabi'
  | 'sharjah'
  | 'ajman'
  | 'umm-al-quwain'
  | 'ras-al-khaimah'
  | 'fujairah';

export type LngLatBounds = [[number, number], [number, number]];

export interface AtlasPlace {
  id: string;
  market: MarketId;
  kind: 'country' | 'city' | 'emirate';
  label: Localized;
  center: [number, number];
  bounds: LngLatBounds;
  maxBounds: LngLatBounds;
  minZoom: number;
  maxZoom: number;
}

export interface AtlasPoi {
  id: string;
  market: MarketId;
  place: string;
  kind: 'airport' | 'mall' | 'landmark' | 'beach' | 'transit' | 'hospital' | 'campus';
  name: Localized;
  lat: number;
  lng: number;
}

/** Morocco national camera — never a world view. */
export const MOROCCO_BOUNDS: LngLatBounds = [
  [-13.35, 27.55],
  [-0.85, 36.05]
];

export const MOROCCO_MAX_BOUNDS: LngLatBounds = [
  [-13.45, 27.45],
  [-0.95, 36.08]
];

/** UAE federation camera covering all seven emirates. */
export const UAE_BOUNDS: LngLatBounds = [
  [51.45, 22.55],
  [56.55, 26.2]
];

export const UAE_MAX_BOUNDS: LngLatBounds = [
  [51.35, 22.5],
  [56.6, 26.25]
];

export const UAE_EMIRATES: { id: UaeEmirateId; label: Localized; center: [number, number]; bounds: LngLatBounds }[] = [
  {
    id: 'abu-dhabi',
    label: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    center: [54.377, 24.454],
    bounds: [
      [51.5, 22.6],
      [55.7, 24.95]
    ]
  },
  {
    id: 'dubai',
    label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    center: [55.271, 25.205],
    bounds: [
      [54.89, 24.79],
      [55.58, 25.36]
    ]
  },
  {
    id: 'sharjah',
    label: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' },
    center: [55.421, 25.346],
    bounds: [
      [55.2, 24.92],
      [56.38, 25.65]
    ]
  },
  {
    id: 'ajman',
    label: { fr: 'Ajman', en: 'Ajman', ar: 'عجمان' },
    center: [55.479, 25.411],
    bounds: [
      [55.42, 25.38],
      [55.62, 25.48]
    ]
  },
  {
    id: 'umm-al-quwain',
    label: { fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين' },
    center: [55.656, 25.565],
    bounds: [
      [55.52, 25.47],
      [55.82, 25.68]
    ]
  },
  {
    id: 'ras-al-khaimah',
    label: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
    center: [55.943, 25.79],
    bounds: [
      [55.7, 25.5],
      [56.2, 26.1]
    ]
  },
  {
    id: 'fujairah',
    label: { fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة' },
    center: [56.341, 25.129],
    bounds: [
      [56.05, 24.9],
      [56.4, 25.7]
    ]
  }
];

export const MOROCCO_CITIES: { id: string; label: Localized; center: [number, number] }[] = [
  { id: 'casablanca', label: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' }, center: [-7.59, 33.573] },
  { id: 'mohammedia', label: { fr: 'Mohammedia', en: 'Mohammedia', ar: 'المحمدية' }, center: [-7.383, 33.686] },
  { id: 'rabat', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' }, center: [-6.842, 34.021] },
  { id: 'kenitra', label: { fr: 'Kénitra', en: 'Kenitra', ar: 'القنيطرة' }, center: [-6.58, 34.261] },
  { id: 'marrakech', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' }, center: [-7.981, 31.63] },
  { id: 'tanger', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' }, center: [-5.834, 35.76] },
  { id: 'agadir', label: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' }, center: [-9.598, 30.428] },
  { id: 'el-jadida', label: { fr: 'El Jadida', en: 'El Jadida', ar: 'الجديدة' }, center: [-8.508, 33.254] },
  { id: 'fes', label: { fr: 'Fès', en: 'Fes', ar: 'فاس' }, center: [-5.0, 34.033] },
  { id: 'meknes', label: { fr: 'Meknès', en: 'Meknes', ar: 'مكناس' }, center: [-5.547, 33.895] },
  { id: 'oujda', label: { fr: 'Oujda', en: 'Oujda', ar: 'وجدة' }, center: [-1.908, 34.681] },
  { id: 'sale', label: { fr: 'Salé', en: 'Salé', ar: 'سلا' }, center: [-6.798, 34.053] },
  { id: 'tetouan', label: { fr: 'Tétouan', en: 'Tetouan', ar: 'تطوان' }, center: [-5.368, 35.578] },
  { id: 'essaouira', label: { fr: 'Essaouira', en: 'Essaouira', ar: 'الصويرة' }, center: [-9.76, 31.508] },
  { id: 'benslimane', label: { fr: 'Benslimane', en: 'Benslimane', ar: 'بنسليمان' }, center: [-7.121, 33.612] },
  { id: 'berrechid', label: { fr: 'Berrechid', en: 'Berrechid', ar: 'برشيد' }, center: [-7.587, 33.265] },
  { id: 'safi', label: { fr: 'Safi', en: 'Safi', ar: 'آسفي' }, center: [-9.237, 32.299] },
  { id: 'al-hoceima', label: { fr: 'Al Hoceïma', en: 'Al Hoceima', ar: 'الحسيمة' }, center: [-3.937, 35.251] },
  { id: 'berkane', label: { fr: 'Berkane', en: 'Berkane', ar: 'بركان' }, center: [-2.32, 34.921] },
  { id: 'martil', label: { fr: 'Martil', en: 'Martil', ar: 'مرتيل' }, center: [-5.275, 35.617] }
];

export const ATLAS_POIS: AtlasPoi[] = [
  { id: 'cmn', market: 'MA', place: 'casablanca', kind: 'airport', name: { fr: 'Aéroport Mohammed V', en: 'Mohammed V Airport', ar: 'مطار محمد الخامس' }, lat: 33.3675, lng: -7.58997 },
  { id: 'casa-port', market: 'MA', place: 'casablanca', kind: 'transit', name: { fr: 'Casa-Port', en: 'Casa-Port station', ar: 'محطة الدار البيضاء الميناء' }, lat: 33.5994, lng: -7.6156 },
  { id: 'morocco-mall', market: 'MA', place: 'casablanca', kind: 'mall', name: { fr: 'Morocco Mall', en: 'Morocco Mall', ar: 'موروكو مول' }, lat: 33.5756, lng: -7.7064 },
  { id: 'anfa-place', market: 'MA', place: 'casablanca', kind: 'mall', name: { fr: 'Anfa Place', en: 'Anfa Place', ar: 'أنفا بلايس' }, lat: 33.5954, lng: -7.6688 },
  { id: 'hassan-ii', market: 'MA', place: 'casablanca', kind: 'landmark', name: { fr: 'Mosquée Hassan II', en: 'Hassan II Mosque', ar: 'مسجد الحسن الثاني' }, lat: 33.6086, lng: -7.6326 },
  { id: 'corniche-casa', market: 'MA', place: 'casablanca', kind: 'beach', name: { fr: 'Corniche Aïn Diab', en: 'Ain Diab corniche', ar: 'كورنيش عين الذئاب' }, lat: 33.5935, lng: -7.678 },
  { id: 'cfc-poi', market: 'MA', place: 'casablanca', kind: 'campus', name: { fr: 'Casablanca Finance City', en: 'Casablanca Finance City', ar: 'القطب المالي للدار البيضاء' }, lat: 33.563, lng: -7.66 },
  { id: 'rabat-ville', market: 'MA', place: 'rabat', kind: 'transit', name: { fr: 'Rabat-Ville', en: 'Rabat-Ville station', ar: 'محطة الرباط المدينة' }, lat: 34.015, lng: -6.836 },
  { id: 'tour-hassan', market: 'MA', place: 'rabat', kind: 'landmark', name: { fr: 'Tour Hassan', en: 'Hassan Tower', ar: 'صومعة حسان' }, lat: 34.024, lng: -6.822 },
  { id: 'rabat-sale', market: 'MA', place: 'rabat', kind: 'airport', name: { fr: 'Aéroport Rabat-Salé', en: 'Rabat-Salé Airport', ar: 'مطار الرباط سلا' }, lat: 34.0515, lng: -6.7515 },
  { id: 'menara', market: 'MA', place: 'marrakech', kind: 'airport', name: { fr: 'Aéroport Marrakech-Ménara', en: 'Marrakesh Menara Airport', ar: 'مطار مراكش المنارة' }, lat: 31.6069, lng: -8.0363 },
  { id: 'jemaa', market: 'MA', place: 'marrakech', kind: 'landmark', name: { fr: 'Jemaa el-Fna', en: 'Jemaa el-Fna', ar: 'ساحة جامع الفنا' }, lat: 31.6258, lng: -7.9891 },
  { id: 'gueliz-gare', market: 'MA', place: 'marrakech', kind: 'transit', name: { fr: 'Gare de Marrakech', en: 'Marrakesh railway station', ar: 'محطة قطار مراكش' }, lat: 31.6306, lng: -8.018 },
  { id: 'tanger-ville', market: 'MA', place: 'tanger', kind: 'transit', name: { fr: 'Tanger-Ville', en: 'Tangier-Ville station', ar: 'محطة طنجة المدينة' }, lat: 35.773, lng: -5.787 },
  { id: 'ibn-battouta', market: 'MA', place: 'tanger', kind: 'airport', name: { fr: 'Aéroport Ibn Battouta', en: 'Ibn Battouta Airport', ar: 'مطار ابن بطوطة' }, lat: 35.7269, lng: -5.9169 },
  { id: 'malabata-beach', market: 'MA', place: 'tanger', kind: 'beach', name: { fr: 'Plage Malabata', en: 'Malabata beach', ar: 'شاطئ مالاباطا' }, lat: 35.779, lng: -5.775 },
  { id: 'al-massira', market: 'MA', place: 'agadir', kind: 'airport', name: { fr: 'Aéroport Al Massira', en: 'Al Massira Airport', ar: 'مطار المسيرة' }, lat: 30.325, lng: -9.413 },
  { id: 'agadir-beach', market: 'MA', place: 'agadir', kind: 'beach', name: { fr: 'Baie d’Agadir', en: 'Agadir bay', ar: 'خليج أكادير' }, lat: 30.414, lng: -9.605 },
  { id: 'marina-agadir-poi', market: 'MA', place: 'agadir', kind: 'landmark', name: { fr: 'Marina d’Agadir', en: 'Agadir Marina', ar: 'مارينا أكادير' }, lat: 30.422, lng: -9.617 },
  { id: 'dxb', market: 'AE', place: 'dubai', kind: 'airport', name: { fr: 'Aéroport de Dubaï', en: 'Dubai International', ar: 'مطار دبي الدولي' }, lat: 25.2532, lng: 55.3657 },
  { id: 'dubai-mall', market: 'AE', place: 'dubai', kind: 'mall', name: { fr: 'Dubai Mall', en: 'Dubai Mall', ar: 'دبي مول' }, lat: 25.1972, lng: 55.2796 },
  { id: 'moe', market: 'AE', place: 'dubai', kind: 'mall', name: { fr: 'Mall of the Emirates', en: 'Mall of the Emirates', ar: 'مول الإمارات' }, lat: 25.1181, lng: 55.2006 },
  { id: 'burj', market: 'AE', place: 'dubai', kind: 'landmark', name: { fr: 'Burj Khalifa', en: 'Burj Khalifa', ar: 'برج خليفة' }, lat: 25.1972, lng: 55.2744 },
  { id: 'marina-walk', market: 'AE', place: 'dubai', kind: 'beach', name: { fr: 'Dubai Marina Walk', en: 'Dubai Marina Walk', ar: 'ممشى دبي مارينا' }, lat: 25.0805, lng: 55.1403 },
  { id: 'dmcc-metro', market: 'AE', place: 'dubai', kind: 'transit', name: { fr: 'Métro DMCC', en: 'DMCC Metro', ar: 'مترو مركز دبي للسلع' }, lat: 25.0708, lng: 55.139 },
  { id: 'auh', market: 'AE', place: 'abu-dhabi', kind: 'airport', name: { fr: 'Aéroport Zayed', en: 'Zayed International', ar: 'مطار زايد الدولي' }, lat: 24.433, lng: 54.6511 },
  { id: 'yas-mall', market: 'AE', place: 'abu-dhabi', kind: 'mall', name: { fr: 'Yas Mall', en: 'Yas Mall', ar: 'ياس مول' }, lat: 24.4886, lng: 54.6083 },
  { id: 'louvre-ad', market: 'AE', place: 'abu-dhabi', kind: 'landmark', name: { fr: 'Louvre Abu Dhabi', en: 'Louvre Abu Dhabi', ar: 'اللوفر أبوظبي' }, lat: 24.5336, lng: 54.3982 },
  { id: 'corniche-ad', market: 'AE', place: 'abu-dhabi', kind: 'beach', name: { fr: 'Corniche d’Abu Dhabi', en: 'Abu Dhabi Corniche', ar: 'كورنيش أبوظبي' }, lat: 24.476, lng: 54.345 },
  { id: 'shj-airport', market: 'AE', place: 'sharjah', kind: 'airport', name: { fr: 'Aéroport de Charjah', en: 'Sharjah Airport', ar: 'مطار الشارقة' }, lat: 25.3286, lng: 55.5172 },
  { id: 'aljada-poi', market: 'AE', place: 'sharjah', kind: 'landmark', name: { fr: 'Aljada', en: 'Aljada', ar: 'الجادة' }, lat: 25.318, lng: 55.478 },
  { id: 'ajman-corniche', market: 'AE', place: 'ajman', kind: 'beach', name: { fr: 'Corniche d’Ajman', en: 'Ajman Corniche', ar: 'كورنيش عجمان' }, lat: 25.417, lng: 55.439 },
  { id: 'ajman-museum', market: 'AE', place: 'ajman', kind: 'landmark', name: { fr: 'Musée d’Ajman', en: 'Ajman Museum', ar: 'متحف عجمان' }, lat: 25.414, lng: 55.445 },
  { id: 'uaq-marina', market: 'AE', place: 'umm-al-quwain', kind: 'landmark', name: { fr: 'Marina UAQ', en: 'UAQ Marina', ar: 'مارينا أم القيوين' }, lat: 25.543, lng: 55.55 },
  { id: 'rak-airport', market: 'AE', place: 'ras-al-khaimah', kind: 'airport', name: { fr: 'Aéroport de Ras Al Khaimah', en: 'Ras Al Khaimah Airport', ar: 'مطار رأس الخيمة' }, lat: 25.6135, lng: 55.9388 },
  { id: 'marjan-poi', market: 'AE', place: 'ras-al-khaimah', kind: 'beach', name: { fr: 'Al Marjan Island', en: 'Al Marjan Island', ar: 'جزيرة المرجان' }, lat: 25.678, lng: 55.742 },
  { id: 'fuj-airport', market: 'AE', place: 'fujairah', kind: 'airport', name: { fr: 'Aéroport de Fujaïrah', en: 'Fujairah Airport', ar: 'مطار الفجيرة' }, lat: 25.1122, lng: 56.324 },
  { id: 'fuj-fort', market: 'AE', place: 'fujairah', kind: 'landmark', name: { fr: 'Fort de Fujaïrah', en: 'Fujairah Fort', ar: 'قلعة الفجيرة' }, lat: 25.128, lng: 56.335 },
  { id: 'fuj-beach', market: 'AE', place: 'fujairah', kind: 'beach', name: { fr: 'Plage de Fujaïrah', en: 'Fujairah beach', ar: 'شاطئ الفجيرة' }, lat: 25.145, lng: 56.357 }
];

export function marketBounds(market: MarketId): LngLatBounds {
  return market === 'MA' ? MOROCCO_BOUNDS : UAE_BOUNDS;
}

export function marketMaxBounds(market: MarketId): LngLatBounds {
  return market === 'MA' ? MOROCCO_MAX_BOUNDS : UAE_MAX_BOUNDS;
}

export function emirateById(id: string) {
  return UAE_EMIRATES.find((item) => item.id === id);
}

export function cityById(id: string) {
  return MOROCCO_CITIES.find((item) => item.id === id);
}

export function padBounds(bounds: LngLatBounds, pad = 0.04): LngLatBounds {
  return [
    [bounds[0][0] - pad, bounds[0][1] - pad],
    [bounds[1][0] + pad, bounds[1][1] + pad]
  ];
}

export function boundsFromPoints(points: Array<{ lat: number; lng: number }>, pad = 0.03): LngLatBounds | null {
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
  if (minLng === maxLng) {
    minLng -= pad;
    maxLng += pad;
  }
  if (minLat === maxLat) {
    minLat -= pad;
    maxLat += pad;
  }
  return padBounds(
    [
      [minLng, minLat],
      [maxLng, maxLat]
    ],
    pad
  );
}

export function pointInPolygon(lng: number, lat: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const toRad = (n: number) => (n * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}
