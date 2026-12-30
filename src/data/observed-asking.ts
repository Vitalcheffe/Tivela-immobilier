/**
 * Observed Moroccan asking-price medians.
 * Source: active Mubawab listings observed 13–27 December 2026
 * (Tivela Intelligence / Invest publication, generated 27 December 2026).
 * These are asking prices, not transaction prices. Single-source bias is disclosed.
 * IPAI remains a separate index and does not publish MAD/m² levels.
 */

export const OBSERVED_ASKING_META = {
  freshness: '13–27 December 2026',
  generated: '27 December 2026',
  source: 'Mubawab active listings — asking prices, not transactions',
  activeProperties: 6900,
  activeResidential: 3923,
  observations: 30526,
  citiesPublished: 22
} as const;

export interface ObservedCityMedian {
  city: string;
  slug: string;
  n: number;
  ppm: number;
  apartmentPpm?: number;
  apartmentN?: number;
}

export const OBSERVED_CITY_MEDIANS: ObservedCityMedian[] = [
  { city: 'Casablanca', slug: 'casablanca', n: 760, ppm: 19046, apartmentPpm: 19444, apartmentN: 287 },
  { city: 'Rabat', slug: 'rabat', n: 526, ppm: 20000, apartmentPpm: 23239, apartmentN: 243 },
  { city: 'Marrakech', slug: 'marrakech', n: 625, ppm: 16250, apartmentPpm: 18367, apartmentN: 227 },
  { city: 'Tanger', slug: 'tanger', n: 136, ppm: 15443, apartmentPpm: 15308, apartmentN: 56 },
  { city: 'Agadir', slug: 'agadir', n: 107, ppm: 15700, apartmentPpm: 14973, apartmentN: 35 },
  { city: 'Bouskoura', slug: 'bouskoura', n: 120, ppm: 14864, apartmentPpm: 12500, apartmentN: 47 },
  { city: 'Fès', slug: 'fes', n: 145, ppm: 7143, apartmentPpm: 6688, apartmentN: 69 },
  { city: 'Oujda', slug: 'oujda', n: 91, ppm: 6991, apartmentPpm: 5397, apartmentN: 29 }
];

export const IPAI_Q3_2026 = {
  period: 'T3 2026',
  source: 'BAM–ANCFCC IPAI',
  nationalQoqPct: 0.1,
  nationalYoyPct: -0.2,
  transactionsQoqPct: -10.6,
  casablancaTxQoqPct: -14.2,
  rabatTxQoqPct: -18.2,
  marrakechTxQoqPct: -26.8
} as const;

export const UAE_EMIRATES = [
  { slug: 'abu-dhabi', fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي', hasZones: true },
  { slug: 'dubai', fr: 'Dubaï', en: 'Dubai', ar: 'دبي', hasZones: true },
  { slug: 'sharjah', fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة', hasZones: true },
  { slug: 'ajman', fr: 'Ajman', en: 'Ajman', ar: 'عجمان', hasZones: false },
  { slug: 'umm-al-quwain', fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين', hasZones: false },
  { slug: 'ras-al-khaimah', fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة', hasZones: true },
  { slug: 'fujairah', fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة', hasZones: false }
] as const;
