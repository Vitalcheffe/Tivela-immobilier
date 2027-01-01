import type { MarketZone } from '@/lib/types';
import { canonicalCitySlug, pagePlaceKey, pageZoneSlug } from './catalog';

export { pagePlaceKey, pageZoneSlug };
import type { UniversePage } from './types';

export const PLACE_COPY: Record<string, { fr: string; en: string; country: 'MA' | 'AE' | 'BOTH' }> = {
  maroc: { fr: 'Maroc', en: 'Morocco', country: 'MA' },
  morocco: { fr: 'Maroc', en: 'Morocco', country: 'MA' },
  emirats: { fr: 'Émirats arabes unis', en: 'United Arab Emirates', country: 'AE' },
  uae: { fr: 'Émirats arabes unis', en: 'United Arab Emirates', country: 'AE' },
  casablanca: { fr: 'Casablanca', en: 'Casablanca', country: 'MA' },
  marrakech: { fr: 'Marrakech', en: 'Marrakech', country: 'MA' },
  rabat: { fr: 'Rabat', en: 'Rabat', country: 'MA' },
  tanger: { fr: 'Tanger', en: 'Tangier', country: 'MA' },
  tangier: { fr: 'Tanger', en: 'Tangier', country: 'MA' },
  agadir: { fr: 'Agadir', en: 'Agadir', country: 'MA' },
  essaouira: { fr: 'Essaouira', en: 'Essaouira', country: 'MA' },
  fes: { fr: 'Fès', en: 'Fez', country: 'MA' },
  fez: { fr: 'Fès', en: 'Fez', country: 'MA' },
  dakhla: { fr: 'Dakhla', en: 'Dakhla', country: 'MA' },
  bouskoura: { fr: 'Bouskoura', en: 'Bouskoura', country: 'MA' },
  'dar-bouazza': { fr: 'Dar Bouazza', en: 'Dar Bouazza', country: 'MA' },
  tamaris: { fr: 'Tamaris', en: 'Tamaris', country: 'MA' },
  mohammedia: { fr: 'Mohammedia', en: 'Mohammedia', country: 'MA' },
  'el-jadida': { fr: 'El Jadida', en: 'El Jadida', country: 'MA' },
  kenitra: { fr: 'Kénitra', en: 'Kenitra', country: 'MA' },
  meknes: { fr: 'Meknès', en: 'Meknes', country: 'MA' },
  'tetouan-tamuda-bay': { fr: 'Tétouan et Tamuda Bay', en: 'Tetouan and Tamuda Bay', country: 'MA' },
  dubai: { fr: 'Dubaï', en: 'Dubai', country: 'AE' },
  'abu-dhabi': { fr: 'Abu Dhabi', en: 'Abu Dhabi', country: 'AE' },
  sharjah: { fr: 'Charjah', en: 'Sharjah', country: 'AE' },
  ajman: { fr: 'Ajman', en: 'Ajman', country: 'AE' },
  'umm-al-quwain': { fr: 'Umm Al Quwain', en: 'Umm Al Quwain', country: 'AE' },
  'ras-al-khaimah': { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', country: 'AE' },
  fujairah: { fr: 'Fujaïrah', en: 'Fujairah', country: 'AE' },
  'palm-jumeirah': { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', country: 'AE' },
  'downtown-dubai': { fr: 'Downtown Dubai', en: 'Downtown Dubai', country: 'AE' },
  'dubai-marina': { fr: 'Dubai Marina', en: 'Dubai Marina', country: 'AE' },
  jvc: { fr: 'JVC', en: 'JVC', country: 'AE' },
  'business-bay': { fr: 'Business Bay', en: 'Business Bay', country: 'AE' },
  'dubai-hills': { fr: 'Dubai Hills Estate', en: 'Dubai Hills Estate', country: 'AE' },
  'creek-harbour': { fr: 'Dubai Creek Harbour', en: 'Dubai Creek Harbour', country: 'AE' },
  meydan: { fr: 'Meydan', en: 'Meydan', country: 'AE' },
  'emirates-hills': { fr: 'Emirates Hills', en: 'Emirates Hills', country: 'AE' },
  palmeraie: { fr: 'Palmeraie', en: 'Palmeraie', country: 'MA' },
  hivernage: { fr: 'Hivernage', en: 'Hivernage', country: 'MA' },
  gueliz: { fr: 'Guéliz', en: 'Gueliz', country: 'MA' },
  amelkis: { fr: 'Amelkis', en: 'Amelkis', country: 'MA' },
  ourika: { fr: "Route de l'Ourika", en: 'Ourika Road', country: 'MA' },
  'anfa-prestige': { fr: 'Anfa', en: 'Anfa', country: 'MA' },
  californie: { fr: 'Californie', en: 'Californie', country: 'MA' },
  cfc: { fr: 'Casa Finance City', en: 'Casablanca Finance City', country: 'MA' },
  'ain-diab': { fr: 'Aïn Diab', en: 'Ain Diab', country: 'MA' },
  racine: { fr: 'Racine', en: 'Racine', country: 'MA' },
  gauthier: { fr: 'Gauthier', en: 'Gauthier', country: 'MA' },
  maarif: { fr: 'Maârif', en: 'Maarif', country: 'MA' },
  souissi: { fr: 'Souissi', en: 'Souissi', country: 'MA' },
  'hay-riad': { fr: 'Hay Riad', en: 'Hay Riad', country: 'MA' },
  agdal: { fr: 'Agdal', en: 'Agdal', country: 'MA' },
  malabata: { fr: 'Malabata', en: 'Malabata', country: 'MA' },
  iberia: { fr: 'Iberia', en: 'Iberia', country: 'MA' },
  'marina-agadir': { fr: "Marina d'Agadir", en: 'Agadir Marina', country: 'MA' },
  founty: { fr: 'Founty', en: 'Founty', country: 'MA' },
  'saadiyat-island': { fr: 'Saadiyat Island', en: 'Saadiyat Island', country: 'AE' },
  'yas-island': { fr: 'Yas Island', en: 'Yas Island', country: 'AE' },
  'al-reem-island': { fr: 'Al Reem Island', en: 'Al Reem Island', country: 'AE' },
  'al-marjan-island': { fr: 'Al Marjan Island', en: 'Al Marjan Island', country: 'AE' },
  aljada: { fr: 'Aljada', en: 'Aljada', country: 'AE' },
  'al-zorah': { fr: 'Al Zorah', en: 'Al Zorah', country: 'AE' },
  'palm-jebel-ali': { fr: 'Palm Jebel Ali', en: 'Palm Jebel Ali', country: 'AE' },
  'emaar-beachfront': { fr: 'Emaar Beachfront', en: 'Emaar Beachfront', country: 'AE' },
  'dubai-south': { fr: 'Dubai South', en: 'Dubai South', country: 'AE' },
  'taghazout-bay': { fr: 'Taghazout Bay', en: 'Taghazout Bay', country: 'MA' },
  'dubai-villas': { fr: 'villas à Dubaï', en: 'Dubai villas', country: 'AE' },
  'dubai-penthouses': { fr: 'penthouses à Dubaï', en: 'Dubai penthouses', country: 'AE' },
  'marrakech-villas': { fr: 'villas à Marrakech', en: 'Marrakech villas', country: 'MA' },
  'marrakech-riads': { fr: 'riads à Marrakech', en: 'Marrakech riads', country: 'MA' },
  'casablanca-villas': { fr: 'villas à Casablanca', en: 'Casablanca villas', country: 'MA' },
  'abu-dhabi-luxury': { fr: 'luxe à Abu Dhabi', en: 'Abu Dhabi luxury', country: 'AE' },
  'abu-dhabi-luxe': { fr: 'luxe à Abu Dhabi', en: 'Abu Dhabi luxury', country: 'AE' },
  'rabat-villas': { fr: 'villas à Rabat', en: 'Rabat villas', country: 'MA' },
  'tangier-luxury': { fr: 'luxe à Tanger', en: 'Tangier luxury', country: 'MA' },
  'tanger-luxe': { fr: 'luxe à Tanger', en: 'Tangier luxury', country: 'MA' },
  'essaouira-riads': { fr: 'riads à Essaouira', en: 'Essaouira riads', country: 'MA' },
  downtown: { fr: 'Downtown Dubai', en: 'Downtown Dubai', country: 'AE' },
  'off-plan': { fr: 'Sur plan', en: 'Off-plan', country: 'AE' },
  ready: { fr: 'Bien livré', en: 'Ready property', country: 'AE' },
  'ready-dubai': { fr: 'Bien livré à Dubaï', en: 'Ready property in Dubai', country: 'AE' },
  'pret-dubai': { fr: 'Bien livré à Dubaï', en: 'Ready property in Dubai', country: 'AE' },
  villa: { fr: 'Villa à Marrakech', en: 'Villa in Marrakech', country: 'MA' },
  riad: { fr: 'Riad à Marrakech', en: 'Riad in Marrakech', country: 'MA' },
  'riad-marrakech': { fr: 'Riad à Marrakech', en: 'Riad in Marrakech', country: 'MA' }
};

const ZONE_CITY_OVERRIDES: Record<string, { city: string; zone?: string }> = {
  bouskoura: { city: 'casablanca', zone: 'bouskoura-golf' },
  'dar-bouazza': { city: 'casablanca', zone: 'dar-bouazza-ocean' },
  tamaris: { city: 'casablanca', zone: 'dar-bouazza-ocean' }
};

export function placeLabelOf(key: string, lang: 'fr' | 'en'): string {
  return PLACE_COPY[key]?.[lang] ?? PLACE_COPY[canonicalCitySlug(key)]?.[lang] ?? key;
}

export function pagePlaceLabel(page: UniversePage): string {
  const zone = pageZoneSlug(page);
  if (zone && PLACE_COPY[zone]) return PLACE_COPY[zone][page.lang];
  if (page.template === 'comparison') {
    const sides = comparisonSides(page);
    if (sides) return `${placeLabelOf(sides.left, page.lang)} / ${placeLabelOf(sides.right, page.lang)}`;
  }
  if (page.template === 'luxury-city') {
    const slug = pathLuxurySlug(page);
    if (slug && PLACE_COPY[slug]) return PLACE_COPY[slug][page.lang];
  }
  if (page.template === 'golden-visa') {
    const emirate = pagePlaceKey(page);
    if (emirate && emirate !== 'dubai' && emirate !== 'uae') return placeLabelOf(emirate, page.lang);
    return page.lang === 'fr' ? 'Dubaï' : 'Dubai';
  }
  if (page.template === 'costs' || page.template === 'mortgage' || page.template === 'guide' || page.template === 'audience') {
    if (page.slug.includes('abu-dhabi') || page.cluster.includes('uae-other') || page.cluster.includes('other-emirates')) {
      return page.lang === 'fr' ? 'Abu Dhabi et les autres émirats' : 'Abu Dhabi and the other emirates';
    }
    if (page.market === 'UAE') return page.lang === 'fr' ? 'Émirats arabes unis' : 'United Arab Emirates';
    if (page.market === 'Morocco+UAE') return page.lang === 'fr' ? 'Maroc et Émirats' : 'Morocco and the UAE';
    return page.lang === 'fr' ? 'Maroc' : 'Morocco';
  }
  return placeLabelOf(pagePlaceKey(page), page.lang);
}

function pathLuxurySlug(page: UniversePage): string {
  const parts = page.slug.split('/').filter(Boolean);
  return parts[2] ?? '';
}

export function pageCountry(page: UniversePage): 'MA' | 'AE' | 'BOTH' {
  if (page.market === 'Morocco+UAE') return 'BOTH';
  if (page.market === 'UAE') return 'AE';
  return 'MA';
}

export function zonesForPage(page: UniversePage, zones: MarketZone[]): MarketZone[] {
  const active = zones.filter((zone) => zone.is_active);
  const place = pagePlaceKey(page);
  const zoneSlug = pageZoneSlug(page);
  const override = ZONE_CITY_OVERRIDES[place];

  if (page.template === 'community' && zoneSlug) {
    const city = canonicalCitySlug(place);
    return active.filter((zone) => zone.slug === zoneSlug && (zone.city === city || zone.city === place));
  }

  if (override?.zone) {
    return active.filter((zone) => zone.slug === override.zone);
  }

  if (page.template === 'comparison') {
    const sides = comparisonSides(page);
    if (!sides) return active;
    const left = zonesForSide(sides.left, active);
    const right = zonesForSide(sides.right, active);
    const seen = new Set<string>();
    return [...left, ...right].filter((zone) => {
      if (seen.has(zone.slug)) return false;
      seen.add(zone.slug);
      return true;
    });
  }

  if (page.template === 'costs' && (page.slug.includes('abu-dhabi') || page.cluster.includes('other-emirates') || page.cluster.includes('uae-other'))) {
    return active.filter((zone) => zone.country === 'AE' && zone.city !== 'dubai' && zone.emirate !== 'dubai');
  }

  if (place === 'maroc' || place === 'morocco') return active.filter((zone) => zone.country === 'MA');
  if (place === 'emirats' || place === 'uae') return active.filter((zone) => zone.country === 'AE');

  if (page.template === 'luxury-city') {
    const luxuryZones = luxuryZoneSlugs(page.cluster);
    if (luxuryZones.length) return active.filter((zone) => luxuryZones.includes(zone.slug));
    const city = pagePlaceKey(page);
    return active.filter((zone) => zone.city === city || zone.emirate === city);
  }

  if (page.template === 'golden-visa') {
    const emirate = pagePlaceKey(page);
    if (emirate === 'abu-dhabi' || emirate === 'ras-al-khaimah') {
      return active.filter((zone) => zone.city === emirate || zone.emirate === emirate);
    }
    return active.filter((zone) => zone.city === 'dubai');
  }

  if (page.market === 'Morocco+UAE' || page.template === 'audience' || page.template === 'guide' || page.template === 'costs' || page.template === 'mortgage') {
    if (page.cluster.includes('dubai') && page.cluster.includes('marrakech')) {
      return active.filter((zone) => zone.city === 'marrakech' || zone.city === 'dubai');
    }
    if (page.market === 'UAE' || page.cluster.includes('dubai') || page.cluster.includes('uae')) {
      return active.filter((zone) => zone.country === 'AE');
    }
    if (page.market === 'Morocco') return active.filter((zone) => zone.country === 'MA');
    return active;
  }

  const city = canonicalCitySlug(place);
  const byCity = active.filter((zone) => zone.city === city || zone.emirate === city);
  if (byCity.length) return byCity;
  if (page.market === 'UAE' && (place === 'abu-dhabi' || place === 'sharjah' || place === 'ajman' || place === 'ras-al-khaimah' || place === 'fujairah' || place === 'umm-al-quwain')) {
    return active.filter((zone) => zone.emirate === place || zone.city === place);
  }
  return byCity;
}

function luxuryZoneSlugs(cluster: string): string[] {
  if (cluster.includes('dubai-villas')) return ['palm-jumeirah', 'emirates-hills', 'dubai-hills'];
  if (cluster.includes('dubai-penthouses')) return ['downtown-dubai', 'dubai-marina', 'palm-jumeirah'];
  if (cluster.includes('marrakech-villas')) return ['palmeraie', 'amelkis', 'ourika', 'hivernage'];
  if (cluster.includes('marrakech-riads')) return ['gueliz', 'hivernage', 'palmeraie'];
  if (cluster.includes('casablanca-villas')) return ['anfa-prestige', 'californie', 'bouskoura-golf', 'dar-bouazza-ocean'];
  if (cluster.includes('rabat-villas')) return ['souissi', 'souissi-villas', 'hay-riad'];
  if (cluster.includes('tangier')) return ['malabata', 'californie-tanger'];
  if (cluster.includes('abu-dhabi')) return [];
  if (cluster.includes('essaouira')) return [];
  return [];
}

export function dubaiZonesOnly(zones: MarketZone[]): boolean {
  const priced = zones.filter((zone) => zone.median_price_per_sqm > 0);
  return priced.length > 0 && priced.every((zone) => zone.city === 'dubai' || zone.emirate === 'dubai');
}

export const MAP_COORDS: Record<string, { lat: number; lng: number }> = {
  casablanca: { lat: 33.5731, lng: -7.5898 },
  marrakech: { lat: 31.6295, lng: -7.9811 },
  rabat: { lat: 34.0209, lng: -6.8416 },
  tanger: { lat: 35.7595, lng: -5.834 },
  agadir: { lat: 30.4278, lng: -9.5981 },
  essaouira: { lat: 31.5085, lng: -9.7595 },
  fes: { lat: 34.0181, lng: -5.0078 },
  dakhla: { lat: 23.6848, lng: -15.958 },
  dubai: { lat: 25.2048, lng: 55.2708 },
  'abu-dhabi': { lat: 24.4539, lng: 54.3773 },
  sharjah: { lat: 25.3463, lng: 55.4209 },
  ajman: { lat: 25.4052, lng: 55.5136 },
  'umm-al-quwain': { lat: 25.5647, lng: 55.5552 },
  'ras-al-khaimah': { lat: 25.7895, lng: 55.9432 },
  fujairah: { lat: 25.1288, lng: 56.3265 },
  'saadiyat-island': { lat: 24.545, lng: 54.435 },
  'yas-island': { lat: 24.488, lng: 54.609 },
  'al-reem-island': { lat: 24.494, lng: 54.407 },
  'al-marjan-island': { lat: 25.68, lng: 55.74 },
  'palm-jebel-ali': { lat: 24.99, lng: 54.98 },
  'emaar-beachfront': { lat: 25.09, lng: 55.14 },
  'dubai-south': { lat: 24.89, lng: 55.16 },
  aljada: { lat: 25.32, lng: 55.48 },
  'al-zorah': { lat: 25.43, lng: 55.48 },
  'taghazout-bay': { lat: 30.54, lng: -9.71 },
  bouskoura: { lat: 33.45, lng: -7.65 },
  'dar-bouazza': { lat: 33.53, lng: -7.82 },
  mohammedia: { lat: 33.68, lng: -7.38 },
  'el-jadida': { lat: 33.23, lng: -8.5 },
  kenitra: { lat: 34.26, lng: -6.58 },
  meknes: { lat: 33.89, lng: -5.55 },
  'tetouan-tamuda-bay': { lat: 35.57, lng: -5.37 }
};

export function mapStopForPage(page: UniversePage, zones: MarketZone[]): { lat: number; lng: number; label: string } | null {
  const zoneSlug = pageZoneSlug(page);
  const zone = zoneSlug ? zones.find((item) => item.slug === zoneSlug && item.lat && item.lng) : null;
  if (zone) return { lat: zone.lat, lng: zone.lng, label: pagePlaceLabel(page) };
  const priced = zonesForPage(page, zones).find((item) => item.lat && item.lng);
  if (priced) return { lat: priced.lat, lng: priced.lng, label: pagePlaceLabel(page) };
  const key = zoneSlug || pagePlaceKey(page);
  const fallback = MAP_COORDS[key] ?? MAP_COORDS[pagePlaceKey(page)];
  if (!fallback) return null;
  return { ...fallback, label: pagePlaceLabel(page) };
}


export function comparisonSides(page: UniversePage): { left: string; right: string } | null {
  const cluster = page.cluster.replace(/^compare-/, '');
  const parts = cluster.split('-vs-');
  if (parts.length !== 2) return null;
  return { left: parts[0], right: parts[1] };
}

export function zonesForSide(side: string, zones: MarketZone[]): MarketZone[] {
  const key = canonicalCitySlug(side);
  if (key === 'morocco' || key === 'maroc') return zones.filter((zone) => zone.country === 'MA' && zone.is_active);
  if (key === 'uae' || key === 'emirats') return zones.filter((zone) => zone.country === 'AE' && zone.is_active);
  if (side === 'dubai-marina') return zones.filter((zone) => zone.slug === 'dubai-marina' && zone.is_active);
  if (side === 'downtown') return zones.filter((zone) => zone.slug === 'downtown-dubai' && zone.is_active);
  if (side === 'jvc') return zones.filter((zone) => zone.slug === 'jvc' && zone.is_active);
  if (side === 'business-bay') return zones.filter((zone) => zone.slug === 'business-bay' && zone.is_active);
  if (side === 'off-plan' || side === 'ready' || side === 'ready-dubai' || side === 'pret-dubai' || side === 'villa' || side === 'riad' || side === 'riad-marrakech') {
    return zones.filter((zone) => (side === 'villa' || side === 'riad' || side === 'riad-marrakech' ? zone.city === 'marrakech' : zone.city === 'dubai') && zone.is_active);
  }
  return zones.filter((zone) => zone.is_active && (zone.city === key || zone.emirate === key || zone.slug === side));
}

export function publishedMedian(zones: MarketZone[]): boolean {
  return zones.some((zone) => zone.median_price_per_sqm > 0);
}

export function mapStopHref(page: UniversePage, locale: string): string {
  const place = canonicalCitySlug(pagePlaceKey(page));
  const zone = pageZoneSlug(page);
  const params = new URLSearchParams();
  if (place && place !== 'maroc' && place !== 'emirats') params.set('city', place);
  if (zone) params.set('zone', zone);
  const query = params.toString();
  return `/${locale}/carte${query ? `?${query}` : ''}`;
}
