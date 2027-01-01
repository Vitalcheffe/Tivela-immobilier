export const UNIVERSE_TEMPLATES = [
  'city-invest',
  'community',
  'off-plan-city',
  'luxury-city',
  'comparison',
  'guide',
  'golden-visa',
  'mortgage',
  'costs',
  'audience'
] as const;

export type UniverseTemplate = (typeof UNIVERSE_TEMPLATES)[number];
export type UniverseLang = 'fr' | 'en';
export type UniverseMarket = 'Morocco' | 'UAE' | 'Morocco+UAE';
export type UniverseStatus = 'upgrade_existing' | 'new_page';
export type UniversePriority = 'P0' | 'P1' | 'P2' | 'P3';

export interface UniversePage {
  slug: string;
  lang: UniverseLang;
  market: UniverseMarket;
  title: string;
  sourceTitle: string;
  h1: string;
  metaDescription: string;
  cluster: string;
  template: UniverseTemplate;
  tools: string;
  status: UniverseStatus;
  score: number;
  priority: UniversePriority;
}

export interface UniversePair {
  cluster: string;
  fr: UniversePage;
  en: UniversePage;
}
