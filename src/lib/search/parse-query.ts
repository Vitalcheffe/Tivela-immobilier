export type SearchCurrency = 'MAD' | 'AED' | 'EUR' | 'USD';
export type SearchType = 'villa' | 'apartment' | 'penthouse' | 'terrain';

export type SearchZoneRef = {
  slug: string;
  city: string;
  country: 'MA' | 'AE';
  names: string[];
};

export type ParsedSearch = {
  raw: string;
  city?: string;
  zoneSlug?: string;
  hub?: 'MA' | 'AE';
  type?: SearchType;
  bedrooms?: number;
  budget?: number;
  currency?: SearchCurrency;
  minYield?: number;
};

const CITY_ALIASES: Record<string, string> = {
  casablanca: 'casablanca',
  casa: 'casablanca',
  'الدار البيضاء': 'casablanca',
  marrakech: 'marrakech',
  marrakesh: 'marrakech',
  مراكش: 'marrakech',
  rabat: 'rabat',
  الرباط: 'rabat',
  tanger: 'tanger',
  tangier: 'tanger',
  طنجة: 'tanger',
  agadir: 'agadir',
  أكادير: 'agadir',
  mohammedia: 'mohammedia',
  المحمدية: 'mohammedia',
  fes: 'fes',
  fez: 'fes',
  فاس: 'fes',
  dubai: 'dubai',
  'dubaï': 'dubai',
  دبي: 'dubai',
  'abu dhabi': 'abu-dhabi',
  'abu-dhabi': 'abu-dhabi',
  'أبوظبي': 'abu-dhabi',
  sharjah: 'sharjah',
  charjah: 'sharjah',
  الشارقة: 'sharjah',
  'ras al khaimah': 'ras-al-khaimah',
  'رأس الخيمة': 'ras-al-khaimah',
  ajman: 'ajman',
  عجمان: 'ajman',
  'umm al quwain': 'umm-al-quwain',
  'أم القيوين': 'umm-al-quwain',
  fujairah: 'fujairah',
  الفجيرة: 'fujairah'
};

const TYPE_ALIASES: Record<string, SearchType> = {
  villa: 'villa',
  villas: 'villa',
  فيلا: 'villa',
  appartement: 'apartment',
  apartment: 'apartment',
  appart: 'apartment',
  شقة: 'apartment',
  penthouse: 'penthouse',
  بنتهاوس: 'penthouse',
  terrain: 'terrain',
  land: 'terrain',
  أرض: 'terrain'
};

function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseAmount(raw: string, suffix: string | undefined): number | null {
  const normalized = raw.replace(/\s/g, '').replace(',', '.');
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  const unit = (suffix ?? '').toLowerCase();
  if (unit === 'm' || unit === 'mn' || unit === 'million' || unit === 'millions' || unit === 'مليون') return Math.round(value * 1_000_000);
  if (unit === 'k') return Math.round(value * 1_000);
  if (value < 1000 && !unit) return Math.round(value * 1_000_000);
  return Math.round(value);
}

export function parseSearchQuery(raw: string, zones: SearchZoneRef[] = []): ParsedSearch {
  const parsed: ParsedSearch = { raw };
  const text = fold(raw);
  if (!text) return parsed;

  const currencyMatch = text.match(/\b(mad|aed|eur|usd|dh|dhs|dirham|dirhams)\b/);
  if (currencyMatch) {
    const token = currencyMatch[1];
    parsed.currency = token === 'aed' ? 'AED' : token === 'eur' ? 'EUR' : token === 'usd' ? 'USD' : 'MAD';
  }

  const budgetMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(millions?|مليون|mn|m|k)?\b/);
  if (budgetMatch) {
    const amount = parseAmount(budgetMatch[1], budgetMatch[2]);
    if (amount) parsed.budget = amount;
  }

  const yieldMatch = text.match(/(?:rendement|yield|عائد|return)\s*(?:min(?:imum)?|>=|≥)?\s*(\d+(?:[.,]\d+)?)\s*%?|(\d+(?:[.,]\d+)?)\s*%/);
  if (yieldMatch) {
    const value = Number((yieldMatch[1] ?? yieldMatch[2] ?? '').replace(',', '.'));
    if (Number.isFinite(value) && value > 0 && value < 30) parsed.minYield = value;
  }

  const bedsMatch = text.match(/(\d+)\s*(?:chambres?|ch\b|beds?|bedrooms?|غرف|غرفة)/);
  if (bedsMatch) parsed.bedrooms = Number(bedsMatch[1]);

  for (const [alias, type] of Object.entries(TYPE_ALIASES)) {
    if (text.includes(fold(alias))) {
      parsed.type = type;
      break;
    }
  }

  const cityEntries = Object.entries(CITY_ALIASES).sort((a, b) => b[0].length - a[0].length);
  for (const [alias, city] of cityEntries) {
    if (text.includes(fold(alias))) {
      parsed.city = city;
      parsed.hub = ['dubai', 'abu-dhabi', 'sharjah', 'ras-al-khaimah', 'ajman', 'umm-al-quwain', 'fujairah'].includes(city) ? 'AE' : 'MA';
      break;
    }
  }

  const zoneHit = zones
    .flatMap((zone) => zone.names.map((name) => ({ zone, name: fold(name) })))
    .filter((item) => item.name.length >= 3 && text.includes(item.name))
    .sort((a, b) => b.name.length - a.name.length)[0];
  if (zoneHit) {
    parsed.zoneSlug = zoneHit.zone.slug;
    parsed.city = zoneHit.zone.city;
    parsed.hub = zoneHit.zone.country;
  }

  return parsed;
}

export function searchToParams(parsed: ParsedSearch): URLSearchParams {
  const params = new URLSearchParams();
  if (parsed.raw) params.set('q', parsed.raw);
  if (parsed.city) params.set('city', parsed.city);
  if (parsed.zoneSlug) params.set('hood', parsed.zoneSlug);
  if (parsed.hub) params.set('hub', parsed.hub === 'AE' ? 'ae' : 'ma');
  if (parsed.type) params.set('type', parsed.type === 'apartment' ? 'apartment' : parsed.type);
  if (parsed.bedrooms) params.set('beds', String(parsed.bedrooms));
  if (parsed.budget) params.set('max', String(parsed.budget));
  if (parsed.currency) params.set('currency', parsed.currency);
  if (parsed.minYield) params.set('yield', String(parsed.minYield));
  return params;
}
