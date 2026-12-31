import type { MarketZone } from './types';

export const HUB_CITIES = [
  'casablanca',
  'marrakech',
  'rabat',
  'tanger',
  'agadir',
  'dubai',
  'abu-dhabi',
  'sharjah',
  'ajman',
  'umm-al-quwain',
  'ras-al-khaimah',
  'fujairah'
] as const;
export type HubCity = (typeof HUB_CITIES)[number];

export const HUB_TYPES = ['appartement', 'villa', 'terrain', 'off-plan'] as const;
export type HubType = (typeof HUB_TYPES)[number];

export const BUYER_PROFILES = ['mre', 'investisseur-etranger', 'golden-visa'] as const;
export type BuyerProfile = (typeof BUYER_PROFILES)[number];

export function isHubCity(value: string): value is HubCity {
  return (HUB_CITIES as readonly string[]).includes(value);
}

export function isHubType(value: string): value is HubType {
  return (HUB_TYPES as readonly string[]).includes(value);
}

export function isBuyerProfile(value: string): value is BuyerProfile {
  return (BUYER_PROFILES as readonly string[]).includes(value);
}

export function zonesForCity(zones: MarketZone[], city: string): MarketZone[] {
  return zones.filter((zone) => zone.city === city && zone.is_active);
}

export function zonesForType(zones: MarketZone[], type: HubType): MarketZone[] {
  if (type === 'appartement') return zones.filter((zone) => zone.asset_class === 'apartment' || zone.asset_class === 'mixed');
  if (type === 'villa') return zones.filter((zone) => zone.asset_class === 'villa' || zone.asset_class === 'mixed');
  if (type === 'terrain') return zones.filter((zone) => zone.asset_class === 'land');
  return zones.filter((zone) => zone.city === 'dubai' || zone.asset_class === 'mixed');
}

export function cityMedian(zones: MarketZone[]): { price: number; yieldPct: number | null; currency: string; sample: number } | null {
  if (zones.length === 0) return null;
  const price = Math.round(zones.reduce((sum, zone) => sum + zone.median_price_per_sqm, 0) / zones.length);
  const yields = zones.map((zone) => zone.gross_yield_pct).filter((value): value is number => value != null);
  const yieldPct = yields.length ? Math.round((yields.reduce((sum, value) => sum + value, 0) / yields.length) * 10) / 10 : null;
  const sample = zones.reduce((sum, zone) => sum + (zone.sample_count ?? 0), 0);
  return { price, yieldPct, currency: zones[0]?.currency ?? 'MAD', sample };
}

export function hubIndexable(zones: MarketZone[]): boolean {
  return zones.length > 0 && zones.some((zone) => zone.median_price_per_sqm > 0);
}
