import { pagePlaceKey, pathWithoutLocale, universePagesForLang } from './catalog';
import type { UniverseLang, UniversePage } from './types';

export interface UniverseLink {
  href: string;
  label: string;
}

export function universeToolLinks(page: UniversePage): UniverseLink[] {
  const lang = page.lang;
  const links: UniverseLink[] = [
    { href: lang === 'fr' ? '/investir' : '/invest', label: lang === 'fr' ? 'Index investir' : 'Invest index' },
    { href: '/simulateur', label: lang === 'fr' ? 'Simulateur' : 'Simulator' },
    { href: '/memo', label: lang === 'fr' ? 'Mémo' : 'Memo' },
    { href: '/marche/comparer', label: lang === 'fr' ? 'Comparateur' : 'Comparator' },
    { href: '/diaspora', label: lang === 'fr' ? 'Parcours diaspora' : 'Diaspora journey' },
    { href: '/carte', label: lang === 'fr' ? 'Carte' : 'Map' },
    { href: '/golden-visa', label: 'Golden Visa' },
    { href: '/contact', label: lang === 'fr' ? 'Écrire à Tivela' : 'Write to Tivela' }
  ];
  if (page.market !== 'UAE') {
    links.splice(5, 0, { href: '/guides/verifier-titre-foncier-ancfcc-maroc', label: lang === 'fr' ? 'Titre ANCFCC' : 'ANCFCC title' });
  }
  return links;
}

export function relatedUniversePages(page: UniversePage, limit = 8): UniversePage[] {
  const lang = page.lang as UniverseLang;
  const place = pagePlaceKey(page);
  const pool = universePagesForLang(lang).filter((item) => item.cluster !== page.cluster);
  const scored = pool
    .map((item) => {
      let score = 0;
      if (pagePlaceKey(item) === place) score += 5;
      if (item.market === page.market) score += 2;
      if (item.template === page.template) score += 2;
      if (item.template === 'city-invest' && page.template === 'community') score += 3;
      if (item.template === 'community' && page.template === 'city-invest') score += 3;
      if (item.priority === 'P0') score += 1;
      return { item, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || b.item.score - a.item.score);
  return scored.slice(0, limit).map((row) => row.item);
}

export function relatedLinks(page: UniversePage): UniverseLink[] {
  return relatedUniversePages(page).map((item) => ({
    href: pathWithoutLocale(item.slug),
    label: item.h1
  }));
}

export function hubGroups(lang: UniverseLang) {
  const pages = universePagesForLang(lang);
  const byMarket = {
    morocco: pages.filter((page) => page.market === 'Morocco' || page.market === 'Morocco+UAE'),
    uae: pages.filter((page) => page.market === 'UAE' || page.market === 'Morocco+UAE')
  };
  const intents = ['city-invest', 'community', 'off-plan-city', 'luxury-city', 'comparison', 'guide', 'golden-visa', 'mortgage', 'costs', 'audience'] as const;
  return {
    byMarket,
    byIntent: intents.map((template) => ({
      template,
      pages: pages.filter((page) => page.template === template)
    })),
    cities: pages.filter((page) => page.template === 'city-invest'),
    communities: pages.filter((page) => page.template === 'community')
  };
}
