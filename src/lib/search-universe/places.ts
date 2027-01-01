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
  'taghazout-bay': { fr: 'Taghazout Bay', en: 'Taghazout Bay', country: 'MA' }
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
  if (page.template === 'costs' || page.template === 'mortgage' || page.template === 'guide' || page.template === 'audience' || page.template === 'golden-visa') {
    if (page.market === 'UAE') return page.lang === 'fr' ? 'Émirats arabes unis' : 'United Arab Emirates';
    if (page.market === 'Morocco+UAE') return page.lang === 'fr' ? 'Maroc et Émirats' : 'Morocco and the UAE';
    return page.lang === 'fr' ? 'Maroc' : 'Morocco';
  }
  return placeLabelOf(pagePlaceKey(page), page.lang);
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

  if (place === 'maroc' || place === 'morocco') return active.filter((zone) => zone.country === 'MA');
  if (place === 'emirats' || place === 'uae') return active.filter((zone) => zone.country === 'AE');

  if (page.template === 'luxury-city') {
    const luxuryZones = luxuryZoneSlugs(page.cluster);
    if (luxuryZones.length) return active.filter((zone) => luxuryZones.includes(zone.slug));
  }

  if (page.market === 'Morocco+UAE' || page.template === 'audience' || page.template === 'guide' || page.template === 'costs' || page.template === 'mortgage' || page.template === 'golden-visa') {
    if (page.cluster.includes('dubai') && page.cluster.includes('marrakech')) {
      return active.filter((zone) => zone.city === 'marrakech' || zone.city === 'dubai');
    }
    if (page.market === 'UAE') return active.filter((zone) => zone.country === 'AE');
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
  return [];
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
  if (side === 'off-plan' || side === 'ready' || side === 'villa' || side === 'riad') {
    return zones.filter((zone) => (side === 'villa' || side === 'riad' ? zone.city === 'marrakech' : zone.city === 'dubai') && zone.is_active);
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
