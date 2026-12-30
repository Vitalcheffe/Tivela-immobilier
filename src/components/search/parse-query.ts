import { CITIES } from '@/lib/constants';
import { MARKET_ZONES } from '@/data/zones';

export interface ParsedSearch {
  raw: string;
  city?: string;
  zone?: string;
  hub?: 'MA' | 'AE';
  intent?: 'buy' | 'rent' | 'invest' | 'sell';
  type?: 'villa' | 'appartement' | 'terrain' | 'penthouse';
  budget?: number;
  currency?: 'MAD' | 'AED' | 'EUR' | 'USD';
  collectionHref: string;
  mapHref: string;
  simulatorHref: string;
}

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
  rak: 'ras-al-khaimah',
  ajman: 'ajman',
  fujairah: 'fujairah',
  'umm al quwain': 'umm-al-quwain'
};

function parseBudget(text: string): { budget?: number; currency?: ParsedSearch['currency'] } {
  const currency = /\baed\b|درهم إماراتي/i.test(text)
    ? 'AED'
    : /\beur\b|€/i.test(text)
      ? 'EUR'
      : /\busd\b|\$/i.test(text)
        ? 'USD'
        : /\bmad\b|dh\b|درهم/i.test(text)
          ? 'MAD'
          : undefined;
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*(m|mn|million|millions)?/i);
  if (!match) return { currency };
  let value = Number(match[1].replace(',', '.'));
  if (!Number.isFinite(value)) return { currency };
  if (match[2] || value < 1000) value *= 1_000_000;
  return { budget: Math.round(value), currency };
}

export function parseNaturalQuery(raw: string): ParsedSearch {
  const text = raw.trim().toLowerCase();
  let city: string | undefined;
  for (const [alias, slug] of Object.entries(CITY_ALIASES)) {
    if (text.includes(alias)) {
      city = slug;
      break;
    }
  }
  const zone = MARKET_ZONES.find((item) => text.includes(item.slug.replace(/-/g, ' ')) || text.includes(item.name.fr.toLowerCase()) || text.includes(item.name.en.toLowerCase()));
  if (zone && !city) city = zone.city;
  const hub = city ? CITIES.find((item) => item.slug === city)?.country ?? (zone?.country === 'AE' ? 'AE' : 'MA') : undefined;
  const intent = /\b(invest|investir|استثمار)\b/.test(text)
    ? 'invest'
    : /\b(rent|louer|location|كراء|إيجار)\b/.test(text)
      ? 'rent'
      : /\b(sell|vendre|بيع)\b/.test(text)
        ? 'sell'
        : /\b(buy|acheter|achat|شراء)\b/.test(text)
          ? 'buy'
          : undefined;
  const type = /\bvilla\b|فيلا/.test(text)
    ? 'villa'
    : /\bpenthouse|بنتهاوس/.test(text)
      ? 'penthouse'
      : /\bterrain|land|أرض/.test(text)
        ? 'terrain'
        : /\bappart|apartment|شقة/.test(text)
          ? 'appartement'
          : undefined;
  const money = parseBudget(text);
  const params = new URLSearchParams();
  if (city) params.set('city', city);
  if (zone) params.set('hood', zone.slug);
  if (intent === 'invest') params.set('intent', 'invest');
  else if (intent === 'buy') params.set('intent', 'buy');
  if (type === 'appartement') params.set('category', 'apartment');
  else if (type) params.set('category', type);
  if (money.budget) params.set('budget', String(money.budget));
  if (money.currency) params.set('currency', money.currency);
  if (hub) params.set('hub', hub.toLowerCase());
  if (!city && !zone && raw.trim()) params.set('q', raw.trim());

  const map = new URLSearchParams();
  if (hub) map.set('hub', hub);
  if (city) map.set('region', city);
  if (zone) map.set('zone', zone.slug);
  if (money.budget) map.set('budget', String(money.budget));
  if (money.currency) map.set('currency', money.currency);
  if (intent) map.set('intent', intent);
  if (type) map.set('type', type);

  const sim = new URLSearchParams();
  if (zone) sim.set('zone', zone.slug);
  if (money.budget) sim.set('budget', String(money.budget));
  if (money.currency) sim.set('currency', money.currency);

  return {
    raw,
    city,
    zone: zone?.slug,
    hub,
    intent,
    type,
    budget: money.budget,
    currency: money.currency,
    collectionHref: intent === 'sell' ? '/sell' : `/collection?${params.toString()}`,
    mapHref: `/carte?${map.toString()}`,
    simulatorHref: `/simulateur?${sim.toString()}`
  };
}
