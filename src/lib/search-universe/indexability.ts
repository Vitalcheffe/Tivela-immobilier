import type { MarketZone } from '@/lib/types';
import { zoneIndexable } from '@/features/quartiers/indexable';
import { publishedMedian, zonesForPage, zonesForSide, comparisonSides } from './places';
import type { UniversePage } from './types';

const ALWAYS_SUBSTANTIVE: UniversePage['template'][] = ['costs', 'mortgage', 'golden-visa', 'audience', 'guide'];

export function universeIndexable(page: UniversePage, zones: MarketZone[]): boolean {
  if (page.lang !== 'fr' && page.lang !== 'en') return false;

  if (page.template === 'community') {
    const scoped = zonesForPage(page, zones);
    return scoped.some((zone) => zoneIndexable(zone));
  }

  if (page.template === 'city-invest' || page.template === 'luxury-city' || page.template === 'off-plan-city') {
    return publishedMedian(zonesForPage(page, zones));
  }

  if (page.template === 'comparison') {
    const sides = comparisonSides(page);
    if (!sides) return publishedMedian(zonesForPage(page, zones));
    if (sides.left === 'off-plan' || sides.left === 'villa') return true;
    return publishedMedian(zonesForSide(sides.left, zones)) && publishedMedian(zonesForSide(sides.right, zones));
  }

  if (ALWAYS_SUBSTANTIVE.includes(page.template)) {
    if (page.cluster.startsWith('forecast-') || page.cluster.startsWith('price-m2-') || page.cluster.startsWith('rental-yield-')) {
      return publishedMedian(zonesForPage(page, zones));
    }
    return true;
  }

  return publishedMedian(zonesForPage(page, zones));
}

export function universeNoindexReason(page: UniversePage, zones: MarketZone[]): string | null {
  if (universeIndexable(page, zones)) return null;
  return page.lang === 'fr'
    ? 'Médiane publiée absente : page utile, non indexée.'
    : 'No published median yet: useful page, kept out of the index.';
}
