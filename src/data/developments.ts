/**
 * Hub vitrine des programmes off-plan et neufs Tivela — Maroc ↔ Dubaï.
 * Fiches de démonstration, prix et rendements indicatifs, remplaçables depuis le catalogue.
 * Photographies : uniquement les visuels architecturaux déjà présents dans `/public/media/editorial`.
 */

import { FALLBACK_RATES } from '@/lib/constants';

export type DevLocale = 'fr' | 'en' | 'ar';
export type Localized = Record<DevLocale, string>;
export type DevMarket = 'MA' | 'AE';
export type PaymentPlanId = '60/40' | '70/30' | '80/20' | '1pct_monthly';
export type CalculatorPlanId = '60/40' | '70/30' | '80/20';
export type MarketFilter = 'all' | DevMarket;
export type PriceBand = 'all' | 'under_5m' | '5_10m' | 'over_10m';
export type GoldenVisaFilter = 'all' | 'eligible';

export const SQFT_PER_SQM = 10.7639;
export const MOROCCO_FEE_RATE = 0.066;
export const DUBAI_DLD_RATE = 0.04;
export const GOLDEN_VISA_AED = 2_000_000;

export interface UnitAvailability {
  id: string;
  label: Localized;
  bedrooms: number;
  surfaceMin: number;
  surfaceMax: number;
  total: number;
  available: number;
  fromPriceMad: number;
  fromPriceAed: number;
}

export interface GalleryImage {
  src: string;
  alt: Localized;
}

export interface Development {
  slug: string;
  market: DevMarket;
  city: Localized;
  neighborhood: Localized;
  neighborhoodSlug: string;
  name: Localized;
  tagline: Localized;
  description: Localized;
  developer: string;
  delivery: string;
  paymentPlan: PaymentPlanId;
  startingPriceMad: number;
  startingPriceAed: number;
  surfaceMin: number;
  surfaceMax: number;
  bedroomsMin: number;
  bedroomsMax: number;
  projectedNetYield: number;
  goldenVisaEligible: boolean;
  neighborhoodMedianPerSqm: number;
  gallery: GalleryImage[];
  amenities: Localized[];
  units: UnitAvailability[];
  lat: number;
  lng: number;
  featured: boolean;
}

export interface DevelopmentFilters {
  market: MarketFilter;
  paymentPlan: 'all' | PaymentPlanId;
  goldenVisa: GoldenVisaFilter;
  priceBand: PriceBand;
}

export const EMPTY_FILTERS: DevelopmentFilters = {
  market: 'all',
  paymentPlan: 'all',
  goldenVisa: 'all',
  priceBand: 'all'
};

export const PAYMENT_PLANS: PaymentPlanId[] = ['60/40', '70/30', '80/20', '1pct_monthly'];
export const CALCULATOR_PLANS: CalculatorPlanId[] = ['60/40', '70/30', '80/20'];

export function asDevLocale(locale: string): DevLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function loc(locale: DevLocale, value: Localized): string {
  return value[locale];
}

export function madToAed(mad: number): number {
  return Math.round((mad / FALLBACK_RATES.MAD) * FALLBACK_RATES.AED);
}

export function aedToMad(aed: number): number {
  return Math.round((aed / FALLBACK_RATES.AED) * FALLBACK_RATES.MAD);
}

export function aedSqftToAedSqm(aedPerSqft: number): number {
  return Math.round(aedPerSqft * SQFT_PER_SQM);
}

export function nativeCurrency(market: DevMarket): 'MAD' | 'AED' {
  return market === 'MA' ? 'MAD' : 'AED';
}

export function startingPriceNative(dev: Development): number {
  return dev.market === 'MA' ? dev.startingPriceMad : dev.startingPriceAed;
}

export function pricePerSqm(dev: Development): number {
  return Math.round(startingPriceNative(dev) / dev.surfaceMin);
}

export function medianDeltaPct(dev: Development): number {
  const psm = pricePerSqm(dev);
  return ((psm - dev.neighborhoodMedianPerSqm) / dev.neighborhoodMedianPerSqm) * 100;
}

export function availableUnits(dev: Development): number {
  return dev.units.reduce((sum, unit) => sum + unit.available, 0);
}

export function totalUnits(dev: Development): number {
  return dev.units.reduce((sum, unit) => sum + unit.total, 0);
}

export function getDevelopmentBySlug(slug: string): Development | undefined {
  return developments.find((item) => item.slug === slug);
}

export function filterDevelopments(list: Development[], filters: DevelopmentFilters): Development[] {
  return list.filter((dev) => {
    if (filters.market !== 'all' && dev.market !== filters.market) return false;
    if (filters.paymentPlan !== 'all' && dev.paymentPlan !== filters.paymentPlan) return false;
    if (filters.goldenVisa === 'eligible' && !dev.goldenVisaEligible) return false;
    if (filters.priceBand === 'under_5m' && dev.startingPriceMad >= 5_000_000) return false;
    if (filters.priceBand === '5_10m' && (dev.startingPriceMad < 5_000_000 || dev.startingPriceMad >= 10_000_000)) {
      return false;
    }
    if (filters.priceBand === 'over_10m' && dev.startingPriceMad < 10_000_000) return false;
    return true;
  });
}

export interface PlanBreakdown {
  price: number;
  bookingPct: number;
  booking: number;
  constructionPct: number;
  construction: number;
  handoverPct: number;
  handover: number;
  moroccoFee: number;
  dubaiFee: number;
  moroccoAllIn: number;
  dubaiAllIn: number;
}

export function splitPlan(plan: CalculatorPlanId): { during: number; handover: number } {
  if (plan === '70/30') return { during: 70, handover: 30 };
  if (plan === '80/20') return { during: 80, handover: 20 };
  return { during: 60, handover: 40 };
}

export function computePaymentPlan(
  price: number,
  plan: CalculatorPlanId,
  bookingPct: number,
  market: DevMarket
): PlanBreakdown {
  const { during, handover } = splitPlan(plan);
  const safeBooking = Math.min(Math.max(bookingPct, 10), Math.min(20, during));
  const constructionPct = during - safeBooking;
  const booking = Math.round(price * (safeBooking / 100));
  const construction = Math.round(price * (constructionPct / 100));
  const handoverAmt = price - booking - construction;
  const priceMad = market === 'MA' ? price : aedToMad(price);
  const priceAed = market === 'AE' ? price : madToAed(price);
  const moroccoFee = Math.round(priceMad * MOROCCO_FEE_RATE);
  const dubaiFee = Math.round(priceAed * DUBAI_DLD_RATE);
  return {
    price,
    bookingPct: safeBooking,
    booking,
    constructionPct,
    construction,
    handoverPct: handover,
    handover: handoverAmt,
    moroccoFee,
    dubaiFee,
    moroccoAllIn: priceMad + moroccoFee,
    dubaiAllIn: priceAed + dubaiFee
  };
}

function img(src: string, fr: string, en: string, ar: string): GalleryImage {
  return { src, alt: { fr, en, ar } };
}

export const developments: Development[] = [
  {
    slug: 'anfa-golf-residences',
    market: 'MA',
    city: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    neighborhood: { fr: 'Casa Anfa — golf urbain', en: 'Casa Anfa — urban golf', ar: 'أنفا — الغولف الحضري' },
    neighborhoodSlug: 'anfa-prestige',
    name: { fr: 'Anfa Golf Residences', en: 'Anfa Golf Residences', ar: 'أنفا غولف ريزيدنسز' },
    tagline: {
      fr: 'Résidences traversantes face au golf urbain, livraison T4 2027.',
      en: 'Through-apartments facing the urban golf, Q4 2027 handover.',
      ar: 'شقق متقاطعة في مواجهة الغولف الحضري، تسليم الربع الرابع 2027.'
    },
    description: {
      fr: 'Quarante-huit appartements de standing posés sur l’ancien tarmac d’Anfa : béton chaud, travertin, jardins suspendus et conciergerie permanente. Les grandes surfaces plein sud ouvrent sur le golf 9 trous, à dix minutes de Casablanca Finance City. Programme de démonstration Tivela, prix et rendements indicatifs.',
      en: 'Forty-eight premium apartments on Anfa’s former airfield: warm concrete, travertine, hanging gardens and a permanent concierge. The large south-facing units open onto the 9-hole golf, ten minutes from Casablanca Finance City. Tivela demonstration programme; prices and yields are indicative.',
      ar: 'ثمانٍ وأربعون شقة راقية على مدرج أنفا السابق: خرسانة دافئة وترافرتين وحدائق معلّقة وكونسيرج دائم. الوحدات الجنوبية الكبرى تطل على ملعب الغولف ذي التسع حفرات، على بعد عشر دقائق من المركز المالي. برنامج عرض لتيفيلا، والأسعار والعوائد استرشادية.'
    },
    developer: 'Atlas Horizon Development',
    delivery: 'Q4 2027',
    paymentPlan: '70/30',
    startingPriceMad: 4_900_000,
    startingPriceAed: madToAed(4_900_000),
    surfaceMin: 118,
    surfaceMax: 165,
    bedroomsMin: 3,
    bedroomsMax: 4,
    projectedNetYield: 4.3,
    goldenVisaEligible: false,
    neighborhoodMedianPerSqm: 24_500,
    gallery: [
      img('/media/editorial/villa-pool-white.jpg', 'Façade travertin sur le golf', 'Travertine facade over the golf', 'واجهة ترافرتين على الغولف'),
      img('/media/editorial/villa-timber-garden.jpg', 'Jardins suspendus', 'Hanging gardens', 'حدائق معلّقة'),
      img('/media/editorial/villa-pool-terrace.jpg', 'Terrasse plein sud', 'South-facing terrace', 'شرفة جنوبية'),
      img('/media/editorial/interior-open-plan.jpg', 'Séjour traversant', 'Through living room', 'صالة متقاطعة')
    ],
    amenities: [
      { fr: 'Conciergerie', en: 'Concierge', ar: 'كونسيرج' },
      { fr: 'Vue golf', en: 'Golf view', ar: 'إطلالة على الغولف' },
      { fr: 'Jardins suspendus', en: 'Hanging gardens', ar: 'حدائق معلّقة' },
      { fr: 'Parking sous-sol', en: 'Basement parking', ar: 'موقف تحت الأرض' }
    ],
    units: [
      {
        id: '3br',
        label: { fr: '3 chambres', en: '3 bedrooms', ar: '3 غرف' },
        bedrooms: 3,
        surfaceMin: 118,
        surfaceMax: 132,
        total: 28,
        available: 11,
        fromPriceMad: 4_900_000,
        fromPriceAed: madToAed(4_900_000)
      },
      {
        id: '4br',
        label: { fr: '4 chambres', en: '4 bedrooms', ar: '4 غرف' },
        bedrooms: 4,
        surfaceMin: 148,
        surfaceMax: 165,
        total: 20,
        available: 6,
        fromPriceMad: 6_450_000,
        fromPriceAed: madToAed(6_450_000)
      }
    ],
    lat: 33.585,
    lng: -7.638,
    featured: true
  },
  {
    slug: 'cedres-bouskoura-villas',
    market: 'MA',
    city: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
    neighborhood: { fr: 'Bouskoura Golf City', en: 'Bouskoura Golf City', ar: 'بوسكورة جولف سيتي' },
    neighborhoodSlug: 'bouskoura-golf',
    name: { fr: 'Les Cèdres — villas golf', en: 'Les Cèdres — golf villas', ar: 'الأرز — فلل الغولف' },
    tagline: {
      fr: 'Domaine clos de villas contemporaines entre les cèdres du golf.',
      en: 'A gated estate of contemporary villas among the golf cedars.',
      ar: 'مجمع مسوّر من فلل عصرية بين أشجار أرز الغولف.'
    },
    description: {
      fr: 'Quarante-deux villas horizontales en pierre calcaire, piscine à débordement et patio planté, sur des terrains de 700 m² et plus. Adresse familiale à quinze minutes de Casa Anfa, écoles internationales à vélo. Programme de démonstration Tivela.',
      en: 'Forty-two horizontal limestone villas with infinity pools and planted patios, on plots of 700 m² and more. A family address fifteen minutes from Casa Anfa, with international schools within cycling distance. Tivela demonstration programme.',
      ar: 'اثنتان وأربعون فيلا أفقية من الحجر الجيري مع مسبح لا نهائي وفناء مزروع، على قطع تبدأ من 700 م². عنوان عائلي على بعد ربع ساعة من أنفا، والمدارس الدولية على مسافة الدراجة. برنامج عرض لتيفيلا.'
    },
    developer: 'Atlas Horizon Development',
    delivery: 'Q2 2028',
    paymentPlan: '60/40',
    startingPriceMad: 8_900_000,
    startingPriceAed: madToAed(8_900_000),
    surfaceMin: 320,
    surfaceMax: 450,
    bedroomsMin: 4,
    bedroomsMax: 5,
    projectedNetYield: 4.9,
    goldenVisaEligible: false,
    neighborhoodMedianPerSqm: 15_800,
    gallery: [
      img('/media/editorial/villa-glass-dusk.jpg', 'Villa à débordement au crépuscule', 'Infinity-pool villa at dusk', 'فيلا بمسبح لا نهائي عند الغسق'),
      img('/media/editorial/interior-kitchen-oak.jpg', 'Cuisine ouverte sur le patio', 'Kitchen opening onto the patio', 'مطبخ مفتوح على الفناء'),
      img('/media/editorial/villa-white-deck.jpg', 'Deck et piscine', 'Deck and pool', 'سطح خشبي ومسبح'),
      img('/media/editorial/interior-living-white.jpg', 'Séjour double hauteur', 'Double-height living', 'صالة بارتفاع مزدوج')
    ],
    amenities: [
      { fr: 'Domaine clos', en: 'Gated estate', ar: 'مجمع مسوّر' },
      { fr: 'Piscine à débordement', en: 'Infinity pool', ar: 'مسبح لا نهائي' },
      { fr: 'Golf 18 trous', en: '18-hole golf', ar: 'غولف 18 حفرة' },
      { fr: 'Domotique', en: 'Smart home', ar: 'منزل ذكي' }
    ],
    units: [
      {
        id: '4br',
        label: { fr: 'Villa 4 chambres', en: '4-bedroom villa', ar: 'فيلا 4 غرف' },
        bedrooms: 4,
        surfaceMin: 320,
        surfaceMax: 360,
        total: 24,
        available: 9,
        fromPriceMad: 8_900_000,
        fromPriceAed: madToAed(8_900_000)
      },
      {
        id: '5br',
        label: { fr: 'Villa 5 chambres', en: '5-bedroom villa', ar: 'فيلا 5 غرف' },
        bedrooms: 5,
        surfaceMin: 400,
        surfaceMax: 450,
        total: 18,
        available: 5,
        fromPriceMad: 11_400_000,
        fromPriceAed: madToAed(11_400_000)
      }
    ],
    lat: 33.471,
    lng: -7.673,
    featured: true
  },
  {
    slug: 'ocean-terraces-dar-bouazza',
    market: 'MA',
    city: { fr: 'Dar Bouazza', en: 'Dar Bouazza', ar: 'دار بوعزة' },
    neighborhood: { fr: 'Front de mer atlantique', en: 'Atlantic oceanfront', ar: 'الواجهة الأطلسية' },
    neighborhoodSlug: 'dar-bouazza-ocean',
    name: { fr: 'Ocean Terraces — Dar Bouazza', en: 'Ocean Terraces — Dar Bouazza', ar: 'أوشن تيراس — دار بوعزة' },
    tagline: {
      fr: 'Barres basses vue océan, terrasses profondes, accès au sentier côtier.',
      en: 'Low ocean-view bars, deep terraces, coastal-path access.',
      ar: 'كتل منخفضة بإطلالة على المحيط، شرفات عميقة، ومدخل إلى الممر الساحلي.'
    },
    description: {
      fr: 'Trois volumes bas épousent la falaise sud de Casablanca. Vue mer systématique, terrasses de 18 m² et plus, et une clientèle MRE qui cherche le littoral sans quitter l’aire urbaine. Programme de démonstration Tivela.',
      en: 'Three low volumes follow Casablanca’s southern cliff. Systematic sea views, terraces of 18 m² and more, and an MRE clientele seeking the coastline without leaving the urban area. Tivela demonstration programme.',
      ar: 'ثلاث كتل منخفضة تحتضن المنحدر الجنوبي للدار البيضاء. إطلالة بحرية دائمة، شرفات من 18 م² فأكثر، وزبائن مغاربة العالم الباحثون عن الساحل دون مغادرة المجال الحضري. برنامج عرض لتيفيلا.'
    },
    developer: 'Atlas Horizon Development',
    delivery: 'Q4 2027',
    paymentPlan: '80/20',
    startingPriceMad: 2_950_000,
    startingPriceAed: madToAed(2_950_000),
    surfaceMin: 88,
    surfaceMax: 126,
    bedroomsMin: 2,
    bedroomsMax: 3,
    projectedNetYield: 5.2,
    goldenVisaEligible: false,
    neighborhoodMedianPerSqm: 17_200,
    gallery: [
      img('/media/editorial/villa-black-day.jpg', 'Volumes bas sur la falaise', 'Low volumes on the cliff', 'كتل منخفضة على المنحدر'),
      img('/media/editorial/villa-pool-deck.jpg', 'Terrasse et horizon atlantique', 'Terrace and Atlantic horizon', 'شرفة وأفق أطلسي'),
      img('/media/editorial/interior-bath.jpg', 'Salle d’eau pierre claire', 'Light-stone bathroom', 'حمّام بحجر فاتح'),
      img('/media/editorial/villa-dusk.jpg', 'Crépuscule sur le littoral', 'Dusk on the coastline', 'غسق على الساحل')
    ],
    amenities: [
      { fr: 'Vue mer', en: 'Sea view', ar: 'إطلالة بحرية' },
      { fr: 'Terrasses profondes', en: 'Deep terraces', ar: 'شرفات عميقة' },
      { fr: 'Accès plage', en: 'Beach access', ar: 'مدخل للشاطئ' },
      { fr: 'Faible densité', en: 'Low density', ar: 'كثافة منخفضة' }
    ],
    units: [
      {
        id: '2br',
        label: { fr: '2 chambres vue mer', en: '2-bedroom sea view', ar: 'غرفتان بإطلالة بحرية' },
        bedrooms: 2,
        surfaceMin: 88,
        surfaceMax: 98,
        total: 22,
        available: 8,
        fromPriceMad: 2_950_000,
        fromPriceAed: madToAed(2_950_000)
      },
      {
        id: '3br',
        label: { fr: '3 chambres terrasse', en: '3-bedroom terrace', ar: '3 غرف مع شرفة' },
        bedrooms: 3,
        surfaceMin: 112,
        surfaceMax: 126,
        total: 16,
        available: 4,
        fromPriceMad: 4_180_000,
        fromPriceAed: madToAed(4_180_000)
      }
    ],
    lat: 33.536,
    lng: -7.789,
    featured: false
  },
  {
    slug: 'amelkis-palmeraie-villas',
    market: 'MA',
    city: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    neighborhood: { fr: 'Palmeraie / Amelkis', en: 'Palmeraie / Amelkis', ar: 'النخيل / أميلكيس' },
    neighborhoodSlug: 'palmeraie',
    name: { fr: 'Amelkis Edge — villas Palmeraie', en: 'Amelkis Edge — Palmeraie villas', ar: 'أميلكيس إيدج — فلل النخيل' },
    tagline: {
      fr: 'Domaine clos de villas contemporaines marocaines, services hôteliers.',
      en: 'Gated contemporary Moroccan villas with hotel services.',
      ar: 'مجمع مسوّر من فلل مغربية عصرية مع خدمات فندقية.'
    },
    description: {
      fr: 'Dix-huit villas entre Amelkis et la Palmeraie : murs de pisé réinterprétés, patios plantés, piscines chauffées et intendance à la carte. À cinq minutes des golfs, occupation saisonnière européenne et golfe. Programme de démonstration Tivela.',
      en: 'Eighteen villas between Amelkis and the Palmeraie: reinterpreted earthen walls, planted patios, heated pools and à-la-carte estate services. Five minutes from the golf courses, with European and Gulf seasonal occupancy. Tivela demonstration programme.',
      ar: 'ثماني عشرة فيلا بين أميلكيس والنخيل: جدران طينية بروح جديدة، أفنية مزروعة، مسابح مدفأة وخدمات ضيافة عند الطلب. على بعد خمس دقائق من ملاعب الغولف، بإشغال موسمي أوروبي وخليجي. برنامج عرض لتيفيلا.'
    },
    developer: 'Medina Prestige Group',
    delivery: 'Q2 2027',
    paymentPlan: '70/30',
    startingPriceMad: 12_500_000,
    startingPriceAed: madToAed(12_500_000),
    surfaceMin: 420,
    surfaceMax: 580,
    bedroomsMin: 5,
    bedroomsMax: 6,
    projectedNetYield: 5.6,
    goldenVisaEligible: false,
    neighborhoodMedianPerSqm: 27_500,
    gallery: [
      img('/media/editorial/morocco-palmeraie.jpg', 'Palmeraie au crépuscule', 'Palmeraie at dusk', 'النخيل عند الغسق'),
      img('/media/editorial/villa-forest.jpg', 'Villa contemporaine et patio', 'Contemporary villa and patio', 'فيلا عصرية وفناء'),
      img('/media/editorial/morocco-riad.jpg', 'Patio planté', 'Planted patio', 'فناء مزروع'),
      img('/media/editorial/interior-pool-view.jpg', 'Terrasse et vue Atlas', 'Terrace and Atlas view', 'شرفة وإطلالة على الأطلس')
    ],
    amenities: [
      { fr: 'Domaine clos', en: 'Gated estate', ar: 'مجمع مسوّر' },
      { fr: 'Piscine chauffée', en: 'Heated pool', ar: 'مسبح مدفأ' },
      { fr: 'Services hôteliers', en: 'Hotel services', ar: 'خدمات فندقية' },
      { fr: 'Location saisonnière', en: 'Seasonal rental', ar: 'إيجار موسمي' }
    ],
    units: [
      {
        id: '5br',
        label: { fr: 'Villa 5 chambres', en: '5-bedroom villa', ar: 'فيلا 5 غرف' },
        bedrooms: 5,
        surfaceMin: 420,
        surfaceMax: 480,
        total: 10,
        available: 4,
        fromPriceMad: 12_500_000,
        fromPriceAed: madToAed(12_500_000)
      },
      {
        id: '6br',
        label: { fr: 'Villa 6 chambres', en: '6-bedroom villa', ar: 'فيلا 6 غرف' },
        bedrooms: 6,
        surfaceMin: 520,
        surfaceMax: 580,
        total: 8,
        available: 3,
        fromPriceMad: 16_800_000,
        fromPriceAed: madToAed(16_800_000)
      }
    ],
    lat: 31.641,
    lng: -7.981,
    featured: true
  },
  {
    slug: 'hills-fairway-residences',
    market: 'AE',
    city: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    neighborhood: { fr: 'Dubai Hills Estate', en: 'Dubai Hills Estate', ar: 'دبي هيلز' },
    neighborhoodSlug: 'dubai-hills',
    name: { fr: 'Hills Fairway Residences', en: 'Hills Fairway Residences', ar: 'هيلز فيرواي ريزيدنسز' },
    tagline: {
      fr: 'Résidences familiales sur le fairway, écoles à vélo, Golden Visa.',
      en: 'Family residences on the fairway, schools by bike, Golden Visa.',
      ar: 'وحدات عائلية على المضرب، مدارس على مسافة الدراجة، وتأشيرة ذهبية.'
    },
    description: {
      fr: 'Appartements et townhouses contemporains autour du golf 18 trous de Dubai Hills. Parc central, Dubai Hills Mall et écoles internationales dans le master-plan. Ticket d’entrée au-dessus du seuil Golden Visa de 2 M AED. Programme de démonstration Tivela.',
      en: 'Contemporary apartments and townhouses around Dubai Hills’ 18-hole golf. Central park, Dubai Hills Mall and international schools sit inside the master-plan. Entry ticket above the 2M AED Golden Visa threshold. Tivela demonstration programme.',
      ar: 'شقق ومنازل متلاصقة عصرية حول ملعب غولف دبي هيلز ذي الـ18 حفرة. الحديقة المركزية ودبي هيلز مول والمدارس الدولية داخل المخطط. سعر الدخول فوق عتبة التأشيرة الذهبية البالغة مليوني درهم. برنامج عرض لتيفيلا.'
    },
    developer: 'Emerald Desert Estates',
    delivery: 'Q4 2028',
    paymentPlan: '60/40',
    startingPriceAed: 2_450_000,
    startingPriceMad: aedToMad(2_450_000),
    surfaceMin: 95,
    surfaceMax: 210,
    bedroomsMin: 2,
    bedroomsMax: 4,
    projectedNetYield: 5.1,
    goldenVisaEligible: true,
    neighborhoodMedianPerSqm: aedSqftToAedSqm(2380),
    gallery: [
      img('/media/editorial/villa-dusk.jpg', 'Villa contemporaine et piscine', 'Contemporary villa and pool', 'فيلا عصرية ومسبح'),
      img('/media/editorial/villa-white-pool.jpg', 'Piscine familiale', 'Family pool', 'مسبح عائلي'),
      img('/media/editorial/interior-living-white.jpg', 'Séjour ouvert sur le parc', 'Living opening onto the park', 'صالة مفتوحة على الحديقة'),
      img('/media/editorial/interior-kitchen-island.jpg', 'Cuisine îlot', 'Island kitchen', 'مطبخ بجزيرة')
    ],
    amenities: [
      { fr: 'Vue golf', en: 'Golf view', ar: 'إطلالة على الغولف' },
      { fr: 'Parc central', en: 'Central park', ar: 'حديقة مركزية' },
      { fr: 'Écoles internationales', en: 'International schools', ar: 'مدارس دولية' },
      { fr: 'Golden Visa ≥ 2 M AED', en: 'Golden Visa ≥ 2M AED', ar: 'تأشيرة ذهبية ≥ 2 مليون درهم' }
    ],
    units: [
      {
        id: '2br',
        label: { fr: '2 chambres parc', en: '2-bedroom park', ar: 'غرفتان على الحديقة' },
        bedrooms: 2,
        surfaceMin: 95,
        surfaceMax: 118,
        total: 64,
        available: 19,
        fromPriceMad: aedToMad(2_450_000),
        fromPriceAed: 2_450_000
      },
      {
        id: '3br',
        label: { fr: '3 chambres fairway', en: '3-bedroom fairway', ar: '3 غرف على المضرب' },
        bedrooms: 3,
        surfaceMin: 142,
        surfaceMax: 168,
        total: 40,
        available: 12,
        fromPriceMad: aedToMad(3_680_000),
        fromPriceAed: 3_680_000
      },
      {
        id: 'townhouse',
        label: { fr: 'Townhouse 4 chambres', en: '4-bedroom townhouse', ar: 'تاون هاوس 4 غرف' },
        bedrooms: 4,
        surfaceMin: 186,
        surfaceMax: 210,
        total: 18,
        available: 5,
        fromPriceMad: aedToMad(5_150_000),
        fromPriceAed: 5_150_000
      }
    ],
    lat: 25.112,
    lng: 55.251,
    featured: true
  },
  {
    slug: 'palm-gateway-sky',
    market: 'AE',
    city: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    neighborhood: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخيل جميرا' },
    neighborhoodSlug: 'palm-jumeirah',
    name: { fr: 'Sky Residences — Palm Gateway', en: 'Sky Residences — Palm Gateway', ar: 'سكاي ريزيدنسز — بوابة النخيل' },
    tagline: {
      fr: 'Dernière tour à l’entrée du tronc, vue Golfe ou skyline.',
      en: 'Final tower at the trunk entrance, Gulf or skyline views.',
      ar: 'البرج الأخير عند مدخل الجذع، بإطلالة على الخليج أو الأفق.'
    },
    description: {
      fr: 'Résidences en front de mer à l’entrée de Palm Jumeirah : finitions bord de mer, beach club privatif et service vers Atlantis. Ticket patrimonial au-dessus de 6 M AED, éligible Golden Visa. Programme de démonstration Tivela.',
      en: 'Seafront residences at the entrance to Palm Jumeirah: seaside finishes, a private beach club and service to Atlantis. A wealth ticket above 6M AED, Golden Visa eligible. Tivela demonstration programme.',
      ar: 'وحدات على الواجهة البحرية عند مدخل نخيل جميرا: تشطيبات بحرية ونادي شاطئ خاص وخدمة إلى أتلانتس. أصل عقاري فوق 6 ملايين درهم، مؤهل للتأشيرة الذهبية. برنامج عرض لتيفيلا.'
    },
    developer: 'Crescent Waterfront Developers',
    delivery: 'Q2 2028',
    paymentPlan: '70/30',
    startingPriceAed: 6_200_000,
    startingPriceMad: aedToMad(6_200_000),
    surfaceMin: 145,
    surfaceMax: 215,
    bedroomsMin: 2,
    bedroomsMax: 3,
    projectedNetYield: 4.8,
    goldenVisaEligible: true,
    neighborhoodMedianPerSqm: aedSqftToAedSqm(5200),
    gallery: [
      img('/media/editorial/dubai-palm.jpg', 'Palm Jumeirah et Burj Al Arab', 'Palm Jumeirah and Burj Al Arab', 'نخيل جميرا وبرج العرب'),
      img('/media/editorial/dubai-burj-arab.jpg', 'Burj Al Arab face au Palm', 'Burj Al Arab facing the Palm', 'برج العرب في مواجهة النخيل'),
      img('/media/editorial/villa-white-pool.jpg', 'Beach club privatif', 'Private beach club', 'نادي شاطئ خاص'),
      img('/media/editorial/interior-open-plan.jpg', 'Résidence vue Golfe', 'Gulf-view residence', 'وحدة بإطلالة على الخليج')
    ],
    amenities: [
      { fr: 'Vue Golfe', en: 'Gulf view', ar: 'إطلالة على الخليج' },
      { fr: 'Beach club', en: 'Beach club', ar: 'نادي شاطئ' },
      { fr: 'Conciergerie', en: 'Concierge', ar: 'كونسيرج' },
      { fr: 'Golden Visa ≥ 2 M AED', en: 'Golden Visa ≥ 2M AED', ar: 'تأشيرة ذهبية ≥ 2 مليون درهم' }
    ],
    units: [
      {
        id: '2br',
        label: { fr: '2 chambres skyline', en: '2-bedroom skyline', ar: 'غرفتان بإطلالة على الأفق' },
        bedrooms: 2,
        surfaceMin: 145,
        surfaceMax: 162,
        total: 48,
        available: 14,
        fromPriceMad: aedToMad(6_200_000),
        fromPriceAed: 6_200_000
      },
      {
        id: '3br',
        label: { fr: '3 chambres vue Golfe', en: '3-bedroom Gulf view', ar: '3 غرف بإطلالة على الخليج' },
        bedrooms: 3,
        surfaceMin: 188,
        surfaceMax: 215,
        total: 26,
        available: 7,
        fromPriceMad: aedToMad(8_950_000),
        fromPriceAed: 8_950_000
      }
    ],
    lat: 25.105,
    lng: 55.142,
    featured: true
  },
  {
    slug: 'creek-rise-peak',
    market: 'AE',
    city: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    neighborhood: { fr: 'Dubai Creek Harbour', en: 'Dubai Creek Harbour', ar: 'خور دبي' },
    neighborhoodSlug: 'creek-harbour',
    name: { fr: 'Creek Rise — Peak Towers', en: 'Creek Rise — Peak Towers', ar: 'كريك رايز — أبراج بيك' },
    tagline: {
      fr: 'Tours du futur centre-ville, plan 60/40, réserve des flamants.',
      en: 'Future-downtown towers, 60/40 plan, flamingo reserve.',
      ar: 'أبراج وسط المدينة المستقبلي، خطة 60/40، ومحمية الفلامنغو.'
    },
    description: {
      fr: 'Le pari d’appréciation Tivela à Dubaï : tours résidentielles face à la réserve naturelle, Creek Tower en ligne de mire, et un ticket encore sous Downtown. Entrée à 2,15 M AED, au-dessus du seuil Golden Visa. Programme de démonstration.',
      en: 'Tivela’s Dubai appreciation play: residential towers facing the nature reserve, Creek Tower in view, and a ticket still below Downtown. Entry at 2.15M AED, above the Golden Visa threshold. Demonstration programme.',
      ar: 'رهان تيفيلا على ارتفاع القيمة في دبي: أبراج سكنية في مواجهة المحمية الطبيعية، وبرج الخور في الأفق، وسعر دخول لا يزال دون وسط المدينة. الدخول عند 2.15 مليون درهم، فوق عتبة التأشيرة الذهبية. برنامج عرض.'
    },
    developer: 'Meridian Gulf Properties',
    delivery: 'Q4 2027',
    paymentPlan: '60/40',
    startingPriceAed: 2_150_000,
    startingPriceMad: aedToMad(2_150_000),
    surfaceMin: 88,
    surfaceMax: 152,
    bedroomsMin: 1,
    bedroomsMax: 3,
    projectedNetYield: 5.9,
    goldenVisaEligible: true,
    neighborhoodMedianPerSqm: aedSqftToAedSqm(1880),
    gallery: [
      img('/media/editorial/dubai-skyline.jpg', 'Tours sur le Creek', 'Towers over the Creek', 'أبراج فوق الخور'),
      img('/media/editorial/dubai-burj.jpg', 'Ligne de Downtown', 'Downtown skyline', 'أفق وسط المدينة'),
      img('/media/editorial/interior-kitchen-oak.jpg', 'Cuisine ouverte', 'Open kitchen', 'مطبخ مفتوح'),
      img('/media/editorial/villa-glass-dusk.jpg', 'Crépuscule sur le canal', 'Dusk over the canal', 'غسق فوق القناة')
    ],
    amenities: [
      { fr: 'Plan 60/40', en: '60/40 plan', ar: 'خطة 60/40' },
      { fr: 'Réserve naturelle', en: 'Nature reserve', ar: 'محمية طبيعية' },
      { fr: 'Boardwalk', en: 'Boardwalk', ar: 'ممر مائي' },
      { fr: 'Golden Visa ≥ 2 M AED', en: 'Golden Visa ≥ 2M AED', ar: 'تأشيرة ذهبية ≥ 2 مليون درهم' }
    ],
    units: [
      {
        id: '1br',
        label: { fr: '1 chambre Creek', en: '1-bedroom Creek', ar: 'غرفة واحدة على الخور' },
        bedrooms: 1,
        surfaceMin: 88,
        surfaceMax: 96,
        total: 72,
        available: 21,
        fromPriceMad: aedToMad(2_150_000),
        fromPriceAed: 2_150_000
      },
      {
        id: '2br',
        label: { fr: '2 chambres réserve', en: '2-bedroom reserve view', ar: 'غرفتان بإطلالة على المحمية' },
        bedrooms: 2,
        surfaceMin: 118,
        surfaceMax: 132,
        total: 54,
        available: 16,
        fromPriceMad: aedToMad(3_040_000),
        fromPriceAed: 3_040_000
      },
      {
        id: '3br',
        label: { fr: '3 chambres Peak', en: '3-bedroom Peak', ar: '3 غرف بيك' },
        bedrooms: 3,
        surfaceMin: 142,
        surfaceMax: 152,
        total: 22,
        available: 6,
        fromPriceMad: aedToMad(4_280_000),
        fromPriceAed: 4_280_000
      }
    ],
    lat: 25.208,
    lng: 55.352,
    featured: false
  },
  {
    slug: 'canal-front-business-bay',
    market: 'AE',
    city: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    neighborhood: { fr: 'Business Bay', en: 'Business Bay', ar: 'الخليج التجاري' },
    neighborhoodSlug: 'business-bay',
    name: { fr: 'Canal Front Residences', en: 'Canal Front Residences', ar: 'كانال فرونت ريزيدنسز' },
    tagline: {
      fr: 'Résidences sur le canal, plan 1 % mensuel, locataires corporate.',
      en: 'Canal-front residences, 1% monthly plan, corporate tenants.',
      ar: 'وحدات على القناة، خطة 1٪ شهرياً، ومستأجرون من الشركات.'
    },
    description: {
      fr: 'Tour résidentielle sur le canal de Dubaï : vues Burj en fond, demande locative corporate toute l’année, et un échéancier à 1 % par mois jusqu’à la livraison. Ticket d’entrée 2,8 M AED, éligible Golden Visa. Programme de démonstration Tivela.',
      en: 'A residential tower on the Dubai Canal: Burj views as a backdrop, year-round corporate rental demand, and a 1% monthly schedule through handover. Entry ticket 2.8M AED, Golden Visa eligible. Tivela demonstration programme.',
      ar: 'برج سكني على قناة دبي: إطلالة على البرج في الخلفية، وطلب إيجاري من الشركات طوال السنة، وجدول دفع بنسبة 1٪ شهرياً حتى التسليم. سعر الدخول 2.8 مليون درهم، مؤهل للتأشيرة الذهبية. برنامج عرض لتيفيلا.'
    },
    developer: 'Meridian Gulf Properties',
    delivery: 'Q2 2027',
    paymentPlan: '1pct_monthly',
    startingPriceAed: 2_800_000,
    startingPriceMad: aedToMad(2_800_000),
    surfaceMin: 78,
    surfaceMax: 168,
    bedroomsMin: 1,
    bedroomsMax: 3,
    projectedNetYield: 5.4,
    goldenVisaEligible: true,
    neighborhoodMedianPerSqm: aedSqftToAedSqm(2150),
    gallery: [
      img('/media/editorial/dubai-burj.jpg', 'Canal et skyline du Burj', 'Canal and Burj skyline', 'القناة وأفق البرج'),
      img('/media/editorial/dubai-skyline.jpg', 'Business Bay la nuit', 'Business Bay at night', 'الخليج التجاري ليلاً'),
      img('/media/editorial/interior-open-plan.jpg', 'Séjour vue canal', 'Canal-view living', 'صالة بإطلالة على القناة'),
      img('/media/editorial/interior-living-white.jpg', 'Chambre principale', 'Primary bedroom', 'غرفة النوم الرئيسية')
    ],
    amenities: [
      { fr: 'Front de canal', en: 'Canal front', ar: 'واجهة القناة' },
      { fr: 'Vue Burj', en: 'Burj view', ar: 'إطلالة البرج' },
      { fr: 'Plan 1 % mensuel', en: '1% monthly plan', ar: 'خطة 1٪ شهرياً' },
      { fr: 'Golden Visa ≥ 2 M AED', en: 'Golden Visa ≥ 2M AED', ar: 'تأشيرة ذهبية ≥ 2 مليون درهم' }
    ],
    units: [
      {
        id: '1br',
        label: { fr: '1 chambre canal', en: '1-bedroom canal', ar: 'غرفة واحدة على القناة' },
        bedrooms: 1,
        surfaceMin: 78,
        surfaceMax: 86,
        total: 58,
        available: 17,
        fromPriceMad: aedToMad(2_800_000),
        fromPriceAed: 2_800_000
      },
      {
        id: '2br',
        label: { fr: '2 chambres vue Burj', en: '2-bedroom Burj view', ar: 'غرفتان بإطلالة على البرج' },
        bedrooms: 2,
        surfaceMin: 112,
        surfaceMax: 128,
        total: 36,
        available: 9,
        fromPriceMad: aedToMad(3_960_000),
        fromPriceAed: 3_960_000
      },
      {
        id: '3br',
        label: { fr: '3 chambres d’angle', en: '3-bedroom corner', ar: '3 غرف زاوية' },
        bedrooms: 3,
        surfaceMin: 148,
        surfaceMax: 168,
        total: 14,
        available: 3,
        fromPriceMad: aedToMad(5_420_000),
        fromPriceAed: 5_420_000
      }
    ],
    lat: 25.188,
    lng: 55.27,
    featured: true
  }
];
