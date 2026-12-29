import { FALLBACK_RATES } from '@/lib/constants';
import type { RateTable } from '@/lib/types';

export type CarteLocale = 'fr' | 'en' | 'ar';
export type MarketId = 'MA' | 'AE';
export type AssetKind = 'villa' | 'appartement' | 'terrain';
export type LiquidityTier = 'A' | 'B' | 'C';
export type PriceUnit = 'MAD' | 'AED' | 'EUR';
export type MarketFilter = 'all' | 'MA' | 'AE';
export type SortKey = 'price' | 'yield' | 'yoy';

export interface Localized {
  fr: string;
  en: string;
  ar: string;
}

export interface MapZone {
  id: string;
  market: MarketId;
  city: string;
  name: Localized;
  cityName: Localized;
  /** Median transaction price, Moroccan dirhams per square metre. */
  medianMadSqm: number;
  p25MadSqm: number;
  p75MadSqm: number;
  yoy: number;
  grossYield: number;
  netYield: number;
  liquidity: LiquidityTier;
  assets: AssetKind[];
  blurb: Localized;
  /** Position on the architectural plate, 0–100. */
  x: number;
  y: number;
}

export const SQFT_PER_SQM = 10.7639;
export const FEE_MA = 0.066;
export const FEE_AE = 0.045;
export const BUDGET_MIN = 1_500_000;
export const BUDGET_MAX = 30_000_000;
export const BUDGET_STEP = 100_000;
export const DEFAULT_BUDGET = 5_000_000;
export const DEFAULT_ZONE_A = 'bouskoura';
export const DEFAULT_ZONE_B = 'dubai-hills';

export const ZONES: MapZone[] = [
  {
    id: 'bouskoura',
    market: 'MA',
    city: 'casablanca',
    name: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
    cityName: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    medianMadSqm: 15800,
    p25MadSqm: 13200,
    p75MadSqm: 18600,
    yoy: 3.4,
    grossYield: 4.9,
    netYield: 3.6,
    liquidity: 'A',
    assets: ['villa', 'terrain'],
    blurb: {
      fr: 'Golf 18 trous, villas et maisons jumelées. Clientèle MRE en résidence principale.',
      en: '18-hole golf, villas and townhouses. MRE buyers settling a primary residence.',
      ar: 'ملعب غولف بـ18 حفرة، فلل ومنازل متلاصقة. طلب مغاربة العالم على السكن الرئيسي.'
    },
    x: 40.2,
    y: 46.8
  },
  {
    id: 'anfa',
    market: 'MA',
    city: 'casablanca',
    name: { fr: 'Anfa', en: 'Anfa', ar: 'أنفا' },
    cityName: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    medianMadSqm: 24500,
    p25MadSqm: 21000,
    p75MadSqm: 29200,
    yoy: 2.8,
    grossYield: 4.3,
    netYield: 3.1,
    liquidity: 'A',
    assets: ['villa', 'appartement'],
    blurb: {
      fr: 'Golf urbain, CFC et résidences basses tournées vers l’Atlantique.',
      en: 'Urban golf, Casablanca Finance City and low residences facing the Atlantic.',
      ar: 'غولف حضري، المركز المالي ومشاريع منخفضة تتجه نحو الأطلسي.'
    },
    x: 32.4,
    y: 40.6
  },
  {
    id: 'californie',
    market: 'MA',
    city: 'casablanca',
    name: { fr: 'Californie', en: 'Californie', ar: 'كاليفورنيا' },
    cityName: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    medianMadSqm: 21000,
    p25MadSqm: 17800,
    p75MadSqm: 24800,
    yoy: 2.1,
    grossYield: 4.5,
    netYield: 3.3,
    liquidity: 'B',
    assets: ['villa'],
    blurb: {
      fr: 'Villas à jardins, ambassades, calme rare à dix minutes du centre.',
      en: 'Garden villas, embassies, rare calm ten minutes from downtown.',
      ar: 'فلل بحدائق وسفارات وهدوء نادر على بعد عشر دقائق من الوسط.'
    },
    x: 36.8,
    y: 43.4
  },
  {
    id: 'racine',
    market: 'MA',
    city: 'casablanca',
    name: { fr: 'Racine', en: 'Racine', ar: 'راسين' },
    cityName: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    medianMadSqm: 22800,
    p25MadSqm: 19500,
    p75MadSqm: 26500,
    yoy: 3.0,
    grossYield: 4.6,
    netYield: 3.4,
    liquidity: 'A',
    assets: ['appartement'],
    blurb: {
      fr: 'Immeubles de standing, écoles et commerces. Marché locatif profond.',
      en: 'Prime apartment buildings, schools and retail. Deep rental market.',
      ar: 'عمارات راقية ومدارس ومتاجر. سوق إيجار عميق.'
    },
    x: 34.6,
    y: 37.2
  },
  {
    id: 'gauthier',
    market: 'MA',
    city: 'casablanca',
    name: { fr: 'Gauthier', en: 'Gauthier', ar: 'غوتييه' },
    cityName: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    medianMadSqm: 20500,
    p25MadSqm: 17200,
    p75MadSqm: 24100,
    yoy: 2.6,
    grossYield: 4.7,
    netYield: 3.5,
    liquidity: 'A',
    assets: ['appartement'],
    blurb: {
      fr: 'Centre historique des affaires, appartements familiaux et pieds-à-terre.',
      en: 'Historic business core, family apartments and pied-à-terre stock.',
      ar: 'قلب الأعمال التاريخي، شقق عائلية ومساكن إقامة قصيرة.'
    },
    x: 38.8,
    y: 38.6
  },
  {
    id: 'dar-bouazza',
    market: 'MA',
    city: 'casablanca',
    name: { fr: 'Dar Bouazza', en: 'Dar Bouazza', ar: 'دار بوعزة' },
    cityName: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    medianMadSqm: 17200,
    p25MadSqm: 14100,
    p75MadSqm: 20800,
    yoy: 4.1,
    grossYield: 5.1,
    netYield: 3.7,
    liquidity: 'B',
    assets: ['villa', 'terrain'],
    blurb: {
      fr: 'Front de mer sud, villas vue océan et demande locative saisonnière.',
      en: 'Southern seafront, ocean-view villas and seasonal rental demand.',
      ar: 'الواجهة البحرية الجنوبية، فلل بإطلالة على المحيط وطلب إيجار موسمي.'
    },
    x: 28.6,
    y: 45.8
  },
  {
    id: 'ain-diab',
    market: 'MA',
    city: 'casablanca',
    name: { fr: 'Ain Diab', en: 'Ain Diab', ar: 'عين الذياب' },
    cityName: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    medianMadSqm: 23600,
    p25MadSqm: 19800,
    p75MadSqm: 27800,
    yoy: 3.2,
    grossYield: 4.4,
    netYield: 3.2,
    liquidity: 'A',
    assets: ['appartement', 'villa'],
    blurb: {
      fr: 'Corniche, tours résidentielles et villas en retrait de l’océan.',
      en: 'Corniche, residential towers and villas set back from the ocean.',
      ar: 'الكورنيش وأبراج سكنية وفلل متراجعة عن المحيط.'
    },
    x: 29.8,
    y: 37.8
  },
  {
    id: 'souissi',
    market: 'MA',
    city: 'rabat',
    name: { fr: 'Souissi', en: 'Souissi', ar: 'السويسي' },
    cityName: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    medianMadSqm: 27900,
    p25MadSqm: 23000,
    p75MadSqm: 33500,
    yoy: 2.4,
    grossYield: 3.8,
    netYield: 2.7,
    liquidity: 'B',
    assets: ['villa', 'terrain'],
    blurb: {
      fr: 'Ambassades, grandes parcelles, villas patrimoniales de la capitale.',
      en: 'Embassies, large plots, the capital’s heritage villas.',
      ar: 'سفارات وقطع كبيرة وفلل تراثية في العاصمة.'
    },
    x: 50.4,
    y: 27.2
  },
  {
    id: 'hay-riad',
    market: 'MA',
    city: 'rabat',
    name: { fr: 'Hay Riad', en: 'Hay Riad', ar: 'حي الرياض' },
    cityName: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    medianMadSqm: 18200,
    p25MadSqm: 15400,
    p75MadSqm: 21400,
    yoy: 3.6,
    grossYield: 4.6,
    netYield: 3.4,
    liquidity: 'A',
    assets: ['appartement', 'villa'],
    blurb: {
      fr: 'Quartier planifié, ministères, résidences neuves et villas contemporaines.',
      en: 'Planned district, ministries, new residences and contemporary villas.',
      ar: 'حي مخطط ووزارات ومشاريع جديدة وفلل معاصرة.'
    },
    x: 46.2,
    y: 31.4
  },
  {
    id: 'agdal',
    market: 'MA',
    city: 'rabat',
    name: { fr: 'Agdal', en: 'Agdal', ar: 'أكدال' },
    cityName: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    medianMadSqm: 16800,
    p25MadSqm: 14200,
    p75MadSqm: 19600,
    yoy: 2.9,
    grossYield: 5.0,
    netYield: 3.7,
    liquidity: 'A',
    assets: ['appartement'],
    blurb: {
      fr: 'Appartements centraux, universités et commerces. Rotation locative élevée.',
      en: 'Central apartments, universities and retail. High rental turnover.',
      ar: 'شقق مركزية وجامعات ومتاجر. دوران إيجاري مرتفع.'
    },
    x: 43.8,
    y: 27.8
  },
  {
    id: 'palmeraie',
    market: 'MA',
    city: 'marrakech',
    name: { fr: 'Palmeraie', en: 'Palmeraie', ar: 'النخيل' },
    cityName: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    medianMadSqm: 27500,
    p25MadSqm: 22000,
    p75MadSqm: 34000,
    yoy: 4.8,
    grossYield: 5.4,
    netYield: 3.8,
    liquidity: 'B',
    assets: ['villa', 'terrain'],
    blurb: {
      fr: 'Domaines, golfs et villas de loisir. Occupation saisonnière Europe et Golfe.',
      en: 'Estates, golf and leisure villas. European and Gulf seasonal occupancy.',
      ar: 'ضياعات وملاعب غولف وفلل استجمام. إشغال موسمي أوروبي وخليجي.'
    },
    x: 58.6,
    y: 54.2
  },
  {
    id: 'gueliz',
    market: 'MA',
    city: 'marrakech',
    name: { fr: 'Guéliz', en: 'Gueliz', ar: 'كليز' },
    cityName: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    medianMadSqm: 17800,
    p25MadSqm: 14900,
    p75MadSqm: 21000,
    yoy: 3.3,
    grossYield: 5.2,
    netYield: 3.8,
    liquidity: 'A',
    assets: ['appartement'],
    blurb: {
      fr: 'Centre moderne, appartements et riads reconvertis. Liquidité locative.',
      en: 'Modern centre, apartments and converted riads. Strong rental liquidity.',
      ar: 'الوسط الحديث وشقق ورياض محوّلة. سيولة إيجارية قوية.'
    },
    x: 50.8,
    y: 57.6
  },
  {
    id: 'hivernage',
    market: 'MA',
    city: 'marrakech',
    name: { fr: 'Hivernage', en: 'Hivernage', ar: 'إيفرناج' },
    cityName: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    medianMadSqm: 24000,
    p25MadSqm: 19800,
    p75MadSqm: 28600,
    yoy: 3.7,
    grossYield: 5.0,
    netYield: 3.6,
    liquidity: 'A',
    assets: ['appartement', 'villa'],
    blurb: {
      fr: 'Quartier des palaces, à pied de la médina, clientèle internationale.',
      en: 'Palace district, walking distance to the medina, international clientele.',
      ar: 'حي القصور، على مسافة مشي من المدينة القديمة، زبائن دوليون.'
    },
    x: 54.4,
    y: 60.8
  },
  {
    id: 'amelkis',
    market: 'MA',
    city: 'marrakech',
    name: { fr: 'Amelkis', en: 'Amelkis', ar: 'أملكيس' },
    cityName: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    medianMadSqm: 23200,
    p25MadSqm: 19000,
    p75MadSqm: 27800,
    yoy: 4.2,
    grossYield: 5.1,
    netYield: 3.6,
    liquidity: 'B',
    assets: ['villa', 'terrain'],
    blurb: {
      fr: 'Golf et villas contemporaines au sud-est de la Palmeraie.',
      en: 'Golf and contemporary villas south-east of the Palmeraie.',
      ar: 'غولف وفلل معاصرة جنوب شرق النخيل.'
    },
    x: 61.2,
    y: 58.4
  },
  {
    id: 'malabata',
    market: 'MA',
    city: 'tanger',
    name: { fr: 'Malabata', en: 'Malabata', ar: 'مالاباطا' },
    cityName: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
    medianMadSqm: 18500,
    p25MadSqm: 15200,
    p75MadSqm: 22100,
    yoy: 5.1,
    grossYield: 5.2,
    netYield: 3.8,
    liquidity: 'B',
    assets: ['villa', 'appartement'],
    blurb: {
      fr: 'Baie de Tanger, vue détroit, villas panoramiques à 30 minutes de l’Espagne.',
      en: 'Tangier bay, strait views, panoramic villas 30 minutes from Spain.',
      ar: 'خليج طنجة وإطلالة على المضيق وفلل بانورامية على بعد 30 دقيقة من إسبانيا.'
    },
    x: 52.8,
    y: 16.4
  },
  {
    id: 'dubai-hills',
    market: 'AE',
    city: 'dubai',
    name: { fr: 'Dubai Hills Estate', en: 'Dubai Hills Estate', ar: 'دبي هيلز استيت' },
    cityName: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    medianMadSqm: 67660,
    p25MadSqm: 54800,
    p75MadSqm: 81200,
    yoy: 8.4,
    grossYield: 5.0,
    netYield: 4.1,
    liquidity: 'A',
    assets: ['villa', 'appartement'],
    blurb: {
      fr: 'Master-plan familial, golf 18 trous, écoles. Plus forte croissance des quartiers établis.',
      en: 'Family master-plan, 18-hole golf, schools. Strongest growth among established districts.',
      ar: 'مخطط عائلي وغولف 18 حفرة ومدارس. أقوى نمو بين الأحياء الراسخة.'
    },
    x: 52.4,
    y: 74.6
  },
  {
    id: 'palm-jumeirah',
    market: 'AE',
    city: 'dubai',
    name: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخلة جميرا' },
    cityName: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    medianMadSqm: 147820,
    p25MadSqm: 112400,
    p75MadSqm: 198600,
    yoy: 6.2,
    grossYield: 4.4,
    netYield: 3.5,
    liquidity: 'B',
    assets: ['villa', 'appartement'],
    blurb: {
      fr: 'Fronds, plages privées, vue skyline. L’actif patrimonial le plus rare du Golfe.',
      en: 'Fronds, private beaches, skyline views. The Gulf’s rarest wealth asset.',
      ar: 'فروع وشواطئ خاصة وإطلالة على الأفق. أندر أصل ثروة في الخليج.'
    },
    x: 23.8,
    y: 46.2
  },
  {
    id: 'downtown-dubai',
    market: 'AE',
    city: 'dubai',
    name: { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' },
    cityName: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    medianMadSqm: 83860,
    p25MadSqm: 69200,
    p75MadSqm: 102400,
    yoy: 7.1,
    grossYield: 5.3,
    netYield: 4.3,
    liquidity: 'A',
    assets: ['appartement'],
    blurb: {
      fr: 'Pied du Burj Khalifa, fontaines, locataires internationaux, rendement stable.',
      en: 'Foot of Burj Khalifa, fountains, international tenants, stable yield.',
      ar: 'عند سفح برج خليفة والنوافير ومستأجرون دوليون وعائد مستقر.'
    },
    x: 64.8,
    y: 54.8
  },
  {
    id: 'dubai-marina',
    market: 'AE',
    city: 'dubai',
    name: { fr: 'Dubai Marina', en: 'Dubai Marina', ar: 'مرسى دبي' },
    cityName: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    medianMadSqm: 58280,
    p25MadSqm: 47600,
    p75MadSqm: 71400,
    yoy: 5.8,
    grossYield: 6.1,
    netYield: 4.9,
    liquidity: 'A',
    assets: ['appartement'],
    blurb: {
      fr: 'Tours sur la marina, promenade, rendements locatifs leaders des quartiers établis.',
      en: 'Towers over the marina, promenade, leading yields among established districts.',
      ar: 'أبراج فوق المرسى وكورنيش وأعلى العوائد بين الأحياء الراسخة.'
    },
    x: 34.6,
    y: 66.4
  },
  {
    id: 'business-bay',
    market: 'AE',
    city: 'dubai',
    name: { fr: 'Business Bay', en: 'Business Bay', ar: 'الخليج التجاري' },
    cityName: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    medianMadSqm: 61120,
    p25MadSqm: 49800,
    p75MadSqm: 74600,
    yoy: 6.6,
    grossYield: 5.5,
    netYield: 4.4,
    liquidity: 'A',
    assets: ['appartement'],
    blurb: {
      fr: 'Canal, penthouses et location corporate solvable toute l’année.',
      en: 'Canal, penthouses and solvent corporate rentals year-round.',
      ar: 'القناة وبنتهاوس وإيجارات شركات مقتدرة طوال السنة.'
    },
    x: 58.6,
    y: 60.8
  },
  {
    id: 'creek-harbour',
    market: 'AE',
    city: 'dubai',
    name: { fr: 'Creek Harbour', en: 'Creek Harbour', ar: 'خور دبي هاربر' },
    cityName: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    medianMadSqm: 53440,
    p25MadSqm: 42800,
    p75MadSqm: 66200,
    yoy: 9.6,
    grossYield: 5.8,
    netYield: 4.6,
    liquidity: 'B',
    assets: ['appartement', 'villa'],
    blurb: {
      fr: 'Futur centre-ville, réserve des flamants, plus fort potentiel d’appréciation à 5 ans.',
      en: 'Downtown in the making, flamingo reserve, strongest 5-year appreciation potential.',
      ar: 'وسط المدينة قيد التشكل ومحمية الفلامنغو وأقوى إمكانات ارتفاع على 5 سنوات.'
    },
    x: 80.4,
    y: 46.8
  },
  {
    id: 'emirates-hills',
    market: 'AE',
    city: 'dubai',
    name: { fr: 'Emirates Hills', en: 'Emirates Hills', ar: 'تلال الإمارات' },
    cityName: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    medianMadSqm: 99480,
    p25MadSqm: 81200,
    p75MadSqm: 128400,
    yoy: 5.4,
    grossYield: 3.9,
    netYield: 3.1,
    liquidity: 'C',
    assets: ['villa', 'terrain'],
    blurb: {
      fr: 'Villas signature autour du golf Montgomerie. Stock rare, tickets élevés.',
      en: 'Signature villas around Montgomerie golf. Rare stock, high tickets.',
      ar: 'فلل مميزة حول غولف مونتغومري. مخزون نادر وتذاكر مرتفعة.'
    },
    x: 43.2,
    y: 70.8
  }
];

export const ZONE_BY_ID: Record<string, MapZone> = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export function tLocal(value: Localized, locale: CarteLocale): string {
  return value[locale];
}

export function feeRate(market: MarketId): number {
  return market === 'MA' ? FEE_MA : FEE_AE;
}

export function madPerUnit(unit: PriceUnit, rates: RateTable = FALLBACK_RATES): number {
  if (unit === 'MAD') return 1;
  return rates.MAD / rates[unit];
}

export function convertMad(amountMad: number, unit: PriceUnit, rates: RateTable = FALLBACK_RATES): number {
  return amountMad / madPerUnit(unit, rates);
}

export function convertToMad(amount: number, unit: PriceUnit, rates: RateTable = FALLBACK_RATES): number {
  return amount * madPerUnit(unit, rates);
}

export function intlLocale(locale: CarteLocale): string {
  if (locale === 'ar') return 'ar-MA-u-nu-latn';
  return locale === 'en' ? 'en-GB' : 'fr-MA';
}

export function formatInt(value: number, locale: CarteLocale, digits = 0): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value);
}

export function formatMoney(amountMad: number, unit: PriceUnit, locale: CarteLocale, rates?: RateTable, compact = false): string {
  const converted = convertMad(amountMad, unit, rates);
  const useCompact = compact || converted >= 1_000_000;
  const formatted = new Intl.NumberFormat(intlLocale(locale), {
    notation: useCompact ? 'compact' : 'standard',
    maximumFractionDigits: useCompact ? 1 : 0
  }).format(converted);
  return `${formatted} ${unit}`;
}

export function formatUnitPrice(madSqm: number, unit: PriceUnit, locale: CarteLocale, rates?: RateTable): string {
  const converted = convertMad(madSqm, unit, rates);
  return `${formatInt(Math.round(converted), locale)} ${unit}/m²`;
}

export function clampBudget(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_BUDGET;
  const stepped = Math.round(value / BUDGET_STEP) * BUDGET_STEP;
  return Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, stepped));
}

export function parseZoneId(value: string | null | undefined, fallback: string): string {
  if (value && ZONE_BY_ID[value]) return value;
  return fallback;
}

export interface AcquisitionQuote {
  zone: MapZone;
  budgetMad: number;
  feeRate: number;
  feesMad: number;
  priceMad: number;
  surfaceSqm: number;
  grossAnnualMad: number;
  netAnnualMad: number;
  value5yMad: number;
  rent5yMad: number;
  total5yMad: number;
}

export function quoteAcquisition(zone: MapZone, budgetMad: number): AcquisitionQuote {
  const rate = feeRate(zone.market);
  const priceMad = budgetMad / (1 + rate);
  const feesMad = budgetMad - priceMad;
  const surfaceSqm = priceMad / zone.medianMadSqm;
  const grossAnnualMad = priceMad * (zone.grossYield / 100);
  const netAnnualMad = priceMad * (zone.netYield / 100);
  const value5yMad = priceMad * Math.pow(1 + zone.yoy / 100, 5);
  const rent5yMad = netAnnualMad * 5;
  return {
    zone,
    budgetMad,
    feeRate: rate,
    feesMad,
    priceMad,
    surfaceSqm,
    grossAnnualMad,
    netAnnualMad,
    value5yMad,
    rent5yMad,
    total5yMad: value5yMad + rent5yMad
  };
}

export function filterZones(
  zones: MapZone[],
  market: MarketFilter,
  asset: AssetKind | 'all'
): MapZone[] {
  return zones.filter((z) => {
    if (market !== 'all' && z.market !== market) return false;
    if (asset !== 'all' && !z.assets.includes(asset)) return false;
    return true;
  });
}

export function sortZones(zones: MapZone[], sort: SortKey): MapZone[] {
  const copy = [...zones];
  copy.sort((a, b) => {
    if (sort === 'yield') return b.netYield - a.netYield;
    if (sort === 'yoy') return b.yoy - a.yoy;
    return a.medianMadSqm - b.medianMadSqm;
  });
  return copy;
}

export function priceExtent(zones: MapZone[]): { min: number; max: number } {
  const values = zones.flatMap((z) => [z.p25MadSqm, z.medianMadSqm, z.p75MadSqm]);
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function heatColor(value: number, min: number, max: number): string {
  const t = max === min ? 0.5 : (value - min) / (max - min);
  const r = Math.round(232 - t * 150);
  const g = Math.round(214 - t * 150);
  const b = Math.round(168 - t * 90);
  return `rgb(${r} ${g} ${b})`;
}
