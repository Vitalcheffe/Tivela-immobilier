import type { ZoneMedian } from '@/lib/data';

export function defaultMoroccoZone(zones: ZoneMedian[]): ZoneMedian | undefined {
  return zones.find((zone) => zone.slug === 'anfa-prestige') ?? zones.find((zone) => zone.country === 'MA');
}

export function defaultDubaiZone(zones: ZoneMedian[]): ZoneMedian | undefined {
  return zones.find((zone) => zone.slug === 'jvc') ?? zones.find((zone) => zone.country === 'AE');
}

export function zonesForCountry(zones: ZoneMedian[], country: 'MA' | 'AE'): ZoneMedian[] {
  return zones.filter((zone) => zone.country === country);
}
