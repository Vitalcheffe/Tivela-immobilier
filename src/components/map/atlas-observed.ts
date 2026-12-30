/**
 * Observed Morocco asking-price medians, 13–27 December 2026.
 * Source: Tivela Intelligence / Invest published aggregates from active Mubawab listings.
 * These are asking prices, not transactions. Single-source bias is disclosed in the UI.
 * Centroids are approximate Nominatim points for spatial reading only — never a property location.
 * Known bad geocodes (wrong city) are excluded.
 */

export const OBSERVED_ASKING_META = {
  freshness: '13–27 December 2026',
  source: 'Mubawab active listings — asking prices, not transactions',
  bias: 'single-source',
  active: 6900,
  residential: 3923,
  observations: 30526
} as const;

export interface ObservedCityAsking {
  name: string;
  slug: string;
  n: number;
  ppm: number;
  lat: number;
  lng: number;
}

export interface ObservedPlaceAsking {
  city: string;
  slug: string;
  name: string;
  district: string | null;
  n: number;
  ppm: number;
  lat: number;
  lng: number;
}

export const OBSERVED_CITY_ASKING: ObservedCityAsking[] = [
  { name: "Casablanca", slug: "casablanca", n: 760, ppm: 19046, lat: 33.5731, lng: -7.5898 },
  { name: "Marrakech", slug: "marrakech", n: 625, ppm: 16250, lat: 31.6295, lng: -7.9811 },
  { name: "Rabat", slug: "rabat", n: 526, ppm: 20000, lat: 34.0209, lng: -6.8416 },
  { name: "Dar Bouazza", slug: "casablanca", n: 156, ppm: 13523, lat: 33.533, lng: -7.783 },
  { name: "Fès", slug: "fes", n: 145, ppm: 7143, lat: 34.033, lng: -5.0 },
  { name: "Tanger", slug: "tanger", n: 136, ppm: 15443, lat: 35.7595, lng: -5.834 },
  { name: "Meknès", slug: "meknes", n: 129, ppm: 6800, lat: 33.895, lng: -5.547 },
  { name: "Kénitra", slug: "kenitra", n: 126, ppm: 8980, lat: 34.261, lng: -6.58 },
  { name: "Bouskoura", slug: "casablanca", n: 120, ppm: 14864, lat: 33.449, lng: -7.652 },
  { name: "Salé", slug: "sale", n: 112, ppm: 11675, lat: 34.053, lng: -6.798 },
  { name: "Mohammedia", slug: "mohammedia", n: 109, ppm: 12442, lat: 33.686, lng: -7.383 },
  { name: "Agadir", slug: "agadir", n: 107, ppm: 15700, lat: 30.4278, lng: -9.5981 },
  { name: "El Jadida", slug: "el-jadida", n: 94, ppm: 7991, lat: 33.254, lng: -8.508 },
  { name: "Oujda", slug: "oujda", n: 91, ppm: 7083, lat: 34.681, lng: -1.908 },
  { name: "Benslimane", slug: "benslimane", n: 81, ppm: 9249, lat: 33.612, lng: -7.121 },
  { name: "Tétouan", slug: "tetouan", n: 78, ppm: 9799, lat: 35.578, lng: -5.368 },
  { name: "Essaouira", slug: "essaouira", n: 56, ppm: 13239, lat: 31.508, lng: -9.76 },
  { name: "Berrechid", slug: "berrechid", n: 53, ppm: 6984, lat: 33.265, lng: -7.587 },
  { name: "Safi", slug: "safi", n: 51, ppm: 7500, lat: 32.299, lng: -9.237 },
  { name: "Al Hoceima", slug: "al-hoceima", n: 42, ppm: 10958, lat: 35.251, lng: -3.937 },
  { name: "Berkane", slug: "berkane", n: 42, ppm: 6973, lat: 34.921, lng: -2.32 },
  { name: "Martil", slug: "martil", n: 40, ppm: 10417, lat: 35.617, lng: -5.275 },
];

export const OBSERVED_PLACE_ASKING: ObservedPlaceAsking[] = [
  { city: "Rabat", slug: "rabat", name: "Souissi", district: null, n: 149, ppm: 12500, lat: 33.9688418, lng: -6.8348164 },
  { city: "Rabat", slug: "rabat", name: "Hay Riad", district: null, n: 125, ppm: 23636, lat: 33.9569197, lng: -6.8776131 },
  { city: "Marrakech", slug: "marrakech", name: "Guéliz", district: null, n: 104, ppm: 18650, lat: 31.6321881, lng: -8.0108135 },
  { city: "Casablanca", slug: "casablanca", name: "Anfa", district: null, n: 80, ppm: 23333, lat: 33.5846486, lng: -7.6216511 },
  { city: "Casablanca", slug: "casablanca", name: "Californie", district: null, n: 65, ppm: 17000, lat: 33.5411922, lng: -7.626038 },
  { city: "Rabat", slug: "rabat", name: "Agdal", district: null, n: 65, ppm: 21065, lat: 33.9931706, lng: -6.857981 },
  { city: "Casablanca", slug: "casablanca", name: "Maârif", district: null, n: 55, ppm: 20000, lat: 33.5703438, lng: -7.643171 },
  { city: "Bouskoura", slug: "casablanca", name: "Ville Verte", district: null, n: 49, ppm: 20243, lat: 33.474702, lng: -7.6009654 },
  { city: "Casablanca", slug: "casablanca", name: "Sidi Maarouf", district: null, n: 46, ppm: 15195, lat: 33.5286123, lng: -7.646462 },
  { city: "Casablanca", slug: "casablanca", name: "Oasis", district: null, n: 35, ppm: 20000, lat: 33.5546622, lng: -7.6313839 },
  { city: "Casablanca", slug: "casablanca", name: "Hay Hassani", district: null, n: 34, ppm: 12781, lat: 33.551296, lng: -7.6843462 },
  { city: "Casablanca", slug: "casablanca", name: "Aïn Chock", district: null, n: 31, ppm: 24815, lat: 33.5770141, lng: -7.6480351 },
  { city: "Marrakech", slug: "marrakech", name: "Targa", district: null, n: 31, ppm: 12500, lat: 31.642629, lng: -8.035717 },
  { city: "Casablanca", slug: "casablanca", name: "Ain Diab", district: "Anfa", n: 55, ppm: 22895, lat: 33.5811626, lng: -7.6843877 },
  { city: "Casablanca", slug: "casablanca", name: "Les Princesses", district: "Aïn Chock", n: 27, ppm: 24700, lat: 33.5770141, lng: -7.6480351 },
  { city: "Marrakech", slug: "marrakech", name: "Médina Marrakech", district: "Médina", n: 27, ppm: 21333, lat: 31.6291413, lng: -7.9857622 },
  { city: "Rabat", slug: "rabat", name: "Haut Agdal", district: "Agdal", n: 24, ppm: 23520, lat: 33.9931706, lng: -6.857981 },
  { city: "Casablanca", slug: "casablanca", name: "Oulfa", district: "Hay Hassani", n: 23, ppm: 13188, lat: 33.551296, lng: -7.6843462 },
  { city: "Meknès", slug: "meknes", name: "Hamria", district: "Hamria", n: 22, ppm: 8532, lat: 33.9001726, lng: -5.5507495 },
  { city: "Casablanca", slug: "casablanca", name: "Gauthier", district: "Maârif", n: 20, ppm: 23808, lat: 33.5898333, lng: -7.6306305 },
  { city: "Marrakech", slug: "marrakech", name: "Hivernage", district: "Hivernage", n: 20, ppm: 23663, lat: 31.6225589, lng: -8.0083128 },
  { city: "Marrakech", slug: "marrakech", name: "Palmeraie", district: "Palmeraie", n: 20, ppm: 17710, lat: 31.6747627, lng: -7.982627 },
  { city: "Casablanca", slug: "casablanca", name: "Sidi Bernoussi", district: "Sidi Bernoussi", n: 19, ppm: 17391, lat: 33.6190686, lng: -7.5003234 },
  { city: "Kénitra", slug: "kenitra", name: "Mehdia", district: "Mehdia", n: 19, ppm: 8684, lat: 34.2703875, lng: -6.6014248 },
  { city: "Casablanca", slug: "casablanca", name: "Sidi Moumen", district: "Sidi Moumen", n: 18, ppm: 7755, lat: 33.5843834, lng: -7.5072051 },
  { city: "Tanger", slug: "tanger", name: "Malabata", district: "Malabata", n: 18, ppm: 19848, lat: 35.7735159, lng: -5.7905272 },
  { city: "Casablanca", slug: "casablanca", name: "Val Fleury", district: "Oasis", n: 16, ppm: 19588, lat: 33.5546622, lng: -7.6313839 },
  { city: "Salé", slug: "sale", name: "Tabriquet", district: "Tabriquet", n: 15, ppm: 8980, lat: 34.0554847, lng: -6.7887259 },
  { city: "Marrakech", slug: "marrakech", name: "Amelkis", district: "Amelkis", n: 13, ppm: 16274, lat: 31.6121174, lng: -7.9453707 },
  { city: "Casablanca", slug: "casablanca", name: "Anfa Supérieur", district: "Anfa", n: 11, ppm: 28800, lat: 33.5890411, lng: -7.6638742 },
  { city: "Casablanca", slug: "casablanca", name: "Bourgogne", district: "Maârif", n: 11, ppm: 21765, lat: 33.5985679, lng: -7.6418596 },
  { city: "Casablanca", slug: "casablanca", name: "Racine", district: "Maârif", n: 11, ppm: 16585, lat: 33.5896092, lng: -7.6407011 },
];

export function observedCity(slug: string): ObservedCityAsking | undefined {
  return OBSERVED_CITY_ASKING.find((row) => row.slug === slug);
}
