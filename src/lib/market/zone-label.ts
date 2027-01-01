/** Client-safe zone labels. Keep this file free of the server data layer. */

export function zoneNameOf(zone: { name: Record<'fr' | 'en' | 'ar', string> }, locale: 'fr' | 'en' | 'ar'): string {
  return zone.name[locale];
}

export function zoneCityNameOf(zone: { cityLabel: Record<'fr' | 'en' | 'ar', string> }, locale: 'fr' | 'en' | 'ar'): string {
  return zone.cityLabel[locale];
}

export function zonePathOf(zone: { city: string; slug: string }): string {
  return `/marche/${zone.city}/${zone.slug}`;
}
