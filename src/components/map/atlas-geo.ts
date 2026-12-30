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

/** Full Moroccan territory, including the southern provinces down to Lagouira. */
export const MOROCCO_BOUNDS: LngLatBounds = [
  [-17.25, 20.75],
  [-0.95, 35.98]
];

export const MOROCCO_MAX_BOUNDS: LngLatBounds = [
  [-18.1, 20.2],
  [-0.4, 36.4]
];

export const UAE_BOUNDS: LngLatBounds = [
  [51.45, 22.55],
  [56.55, 26.2]
];

export const UAE_MAX_BOUNDS: LngLatBounds = [
  [51.2, 22.3],
  [56.8, 26.45]
];

export const UAE_EMIRATES: { id: UaeEmirateId; fr: string; en: string; ar: string; center: [number, number]; bounds: LngLatBounds }[] = [
  { id: 'abu-dhabi', fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي', center: [54.37, 24.45], bounds: [[51.5, 22.6], [55.7, 24.95]] },
  { id: 'dubai', fr: 'Dubaï', en: 'Dubai', ar: 'دبي', center: [55.27, 25.2], bounds: [[54.89, 24.79], [55.58, 25.36]] },
  { id: 'sharjah', fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة', center: [55.4, 25.35], bounds: [[55.2, 24.95], [56.05, 25.55]] },
  { id: 'ajman', fr: 'Ajman', en: 'Ajman', ar: 'عجمان', center: [55.44, 25.41], bounds: [[55.4, 25.38], [55.62, 25.48]] },
  { id: 'umm-al-quwain', fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين', center: [55.55, 25.56], bounds: [[55.5, 25.48], [55.78, 25.68]] },
  { id: 'ras-al-khaimah', fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة', center: [55.94, 25.79], bounds: [[55.75, 25.55], [56.15, 26.1]] },
  { id: 'fujairah', fr: 'Fujairah', en: 'Fujairah', ar: 'الفجيرة', center: [56.34, 25.13], bounds: [[56.15, 24.95], [56.4, 25.62]] }
];

export function marketBounds(market: MarketId): LngLatBounds {
  return market === 'AE' ? UAE_BOUNDS : MOROCCO_BOUNDS;
}

export function marketMaxBounds(market: MarketId): LngLatBounds {
  return market === 'AE' ? UAE_MAX_BOUNDS : MOROCCO_MAX_BOUNDS;
}

export function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}
