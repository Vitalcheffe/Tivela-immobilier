export type AgentCity =
  | 'Casablanca'
  | 'Bouskoura'
  | 'Marrakech'
  | 'Rabat'
  | 'Tanger'
  | 'Agadir'
  | 'Dubai'
  | 'Abu Dhabi'
  | 'Ras Al Khaimah'
  | 'Sharjah';

export type MarketSide = 'all' | 'MA' | 'AE';
export type ScriptLang = 'fr' | 'en' | 'ar';

export interface Localized {
  fr: string;
  en: string;
  ar: string;
}

export interface RadarMandate {
  id: string;
  listingId: string;
  sellerId: string;
  title: Localized;
  city: AgentCity;
  zone: string;
  country: 'MA' | 'AE';
  price: number;
  currency: 'MAD' | 'AED';
  surface: number;
  bedrooms: number;
  estimateLow: number;
  estimateMid: number;
  estimateHigh: number;
  verified: boolean;
  waitingHours: number;
  commissionHint: number;
}

export interface BuyerMatch {
  id: string;
  name: string;
  city: string;
  country: 'MA' | 'AE' | 'EU' | 'GCC';
  budget: number;
  currency: 'MAD' | 'AED';
  intent: Localized;
  listingId: string;
  listingTitle: Localized;
  score: number;
  phoneMasked: string;
  phone: string;
  mandateLocked: boolean;
}

export interface DailyAction {
  id: 'pitch' | 'whatsapp' | 'visit';
  title: Localized;
  detail: Localized;
  done: boolean;
}

export const AGENT_CITIES: { id: AgentCity; country: 'MA' | 'AE'; label: Localized }[] = [
  { id: 'Casablanca', country: 'MA', label: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' } },
  { id: 'Bouskoura', country: 'MA', label: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' } },
  { id: 'Marrakech', country: 'MA', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' } },
  { id: 'Rabat', country: 'MA', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' } },
  { id: 'Tanger', country: 'MA', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' } },
  { id: 'Agadir', country: 'MA', label: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' } },
  { id: 'Dubai', country: 'AE', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' } },
  { id: 'Abu Dhabi', country: 'AE', label: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' } },
  { id: 'Ras Al Khaimah', country: 'AE', label: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' } },
  { id: 'Sharjah', country: 'AE', label: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' } }
];

export const RADAR_MANDATES: RadarMandate[] = [
  {
    id: 'R-BSK-01',
    listingId: 'M-BSK-01',
    sellerId: 'seller-bsk-01',
    title: { fr: 'Villa Bouskoura Golf — 5 ch.', en: 'Bouskoura Golf villa — 5 bed', ar: 'فيلا بوسكورة غولف — 5 غرف' },
    city: 'Bouskoura',
    zone: 'Golf',
    country: 'MA',
    price: 8_900_000,
    currency: 'MAD',
    surface: 420,
    bedrooms: 5,
    estimateLow: 8_200_000,
    estimateMid: 8_750_000,
    estimateHigh: 9_400_000,
    verified: true,
    waitingHours: 5.5,
    commissionHint: 2.4
  },
  {
    id: 'R-CAS-11',
    listingId: 'M-CAS-11',
    sellerId: 'seller-cas-11',
    title: { fr: 'Duplex Anfa jardin', en: 'Anfa garden duplex', ar: 'دوبلكس أنفا بحديقة' },
    city: 'Casablanca',
    zone: 'Anfa',
    country: 'MA',
    price: 5_600_000,
    currency: 'MAD',
    surface: 210,
    bedrooms: 3,
    estimateLow: 5_200_000,
    estimateMid: 5_550_000,
    estimateHigh: 5_950_000,
    verified: true,
    waitingHours: 1.8,
    commissionHint: 2.5
  },
  {
    id: 'R-RAK-07',
    listingId: 'M-RAK-07',
    sellerId: 'seller-rak-07',
    title: { fr: 'Riad Palmeraie — patio', en: 'Palmeraie riad — patio', ar: 'رياض النخيل — فناء' },
    city: 'Marrakech',
    zone: 'Palmeraie',
    country: 'MA',
    price: 6_200_000,
    currency: 'MAD',
    surface: 310,
    bedrooms: 4,
    estimateLow: 5_700_000,
    estimateMid: 6_150_000,
    estimateHigh: 6_650_000,
    verified: true,
    waitingHours: 2.1,
    commissionHint: 2.3
  },
  {
    id: 'R-RBT-02',
    listingId: 'M-RBT-02',
    sellerId: 'seller-rbt-02',
    title: { fr: 'Appartement Agdal terrasse', en: 'Agdal terrace apartment', ar: 'شقة أكدال مع تراس' },
    city: 'Rabat',
    zone: 'Agdal',
    country: 'MA',
    price: 3_450_000,
    currency: 'MAD',
    surface: 142,
    bedrooms: 3,
    estimateLow: 3_150_000,
    estimateMid: 3_400_000,
    estimateHigh: 3_680_000,
    verified: true,
    waitingHours: 7.2,
    commissionHint: 2.5
  },
  {
    id: 'R-TNG-03',
    listingId: 'M-TNG-03',
    sellerId: 'seller-tng-03',
    title: { fr: 'Villa Malabata vue détroit', en: 'Malabata villa strait view', ar: 'فيلا مالاباطا إطلالة المضيق' },
    city: 'Tanger',
    zone: 'Malabata',
    country: 'MA',
    price: 7_400_000,
    currency: 'MAD',
    surface: 280,
    bedrooms: 4,
    estimateLow: 6_900_000,
    estimateMid: 7_350_000,
    estimateHigh: 7_900_000,
    verified: true,
    waitingHours: 8.4,
    commissionHint: 2.2
  },
  {
    id: 'R-AGA-05',
    listingId: 'M-AGA-05',
    sellerId: 'seller-aga-05',
    title: { fr: 'Villa Founty piscine', en: 'Founty pool villa', ar: 'فيلا فونتي بمسبح' },
    city: 'Agadir',
    zone: 'Founty',
    country: 'MA',
    price: 4_800_000,
    currency: 'MAD',
    surface: 260,
    bedrooms: 4,
    estimateLow: 4_400_000,
    estimateMid: 4_750_000,
    estimateHigh: 5_100_000,
    verified: false,
    waitingHours: 11,
    commissionHint: 2.5
  },
  {
    id: 'R-DXB-22',
    listingId: 'M-DXB-22',
    sellerId: 'seller-dxb-22',
    title: { fr: '3 ch. Dubai Hills Park', en: '3 bed Dubai Hills Park', ar: 'ثلاث غرف دبي هيلز بارك' },
    city: 'Dubai',
    zone: 'Dubai Hills',
    country: 'AE',
    price: 2_850_000,
    currency: 'AED',
    surface: 168,
    bedrooms: 3,
    estimateLow: 2_620_000,
    estimateMid: 2_810_000,
    estimateHigh: 3_040_000,
    verified: true,
    waitingHours: 3.8,
    commissionHint: 2.0
  },
  {
    id: 'R-AUH-04',
    listingId: 'M-AUH-04',
    sellerId: 'seller-auh-04',
    title: { fr: 'Villa Saadiyat Grove', en: 'Saadiyat Grove villa', ar: 'فيلا السعديات غروف' },
    city: 'Abu Dhabi',
    zone: 'Saadiyat',
    country: 'AE',
    price: 9_200_000,
    currency: 'AED',
    surface: 510,
    bedrooms: 5,
    estimateLow: 8_600_000,
    estimateMid: 9_150_000,
    estimateHigh: 9_800_000,
    verified: false,
    waitingHours: 14,
    commissionHint: 2.0
  },
  {
    id: 'R-RAK-19',
    listingId: 'M-RAK-19',
    sellerId: 'seller-uae-19',
    title: { fr: 'Villa Al Marjan vue mer', en: 'Al Marjan sea-view villa', ar: 'فيلا المرجان إطلالة بحر' },
    city: 'Ras Al Khaimah',
    zone: 'Al Marjan',
    country: 'AE',
    price: 3_150_000,
    currency: 'AED',
    surface: 240,
    bedrooms: 4,
    estimateLow: 2_900_000,
    estimateMid: 3_120_000,
    estimateHigh: 3_380_000,
    verified: true,
    waitingHours: 4.6,
    commissionHint: 2.0
  },
  {
    id: 'R-SHJ-08',
    listingId: 'M-SHJ-08',
    sellerId: 'seller-shj-08',
    title: { fr: 'Townhouse Aljada', en: 'Aljada townhouse', ar: 'تاون هاوس الجادة' },
    city: 'Sharjah',
    zone: 'Aljada',
    country: 'AE',
    price: 1_680_000,
    currency: 'AED',
    surface: 190,
    bedrooms: 3,
    estimateLow: 1_540_000,
    estimateMid: 1_660_000,
    estimateHigh: 1_790_000,
    verified: true,
    waitingHours: 6.1,
    commissionHint: 2.0
  }
];

export const BUYER_MATCHES: BuyerMatch[] = [
  {
    id: 'B-01',
    name: 'Sofia L.',
    city: 'Paris',
    country: 'EU',
    budget: 15_500_000,
    currency: 'MAD',
    intent: { fr: 'MRE, villa Californie sous 16 M', en: 'MRE, Californie villa under 16M', ar: 'من الجالية، فيلا كاليفورنيا دون 16 مليوناً' },
    listingId: 'AG-CAS-1888',
    listingTitle: { fr: 'Villa contemporaine Californie', en: 'Contemporary villa Californie', ar: 'فيلا معاصرة كاليفورنيا' },
    score: 91,
    phoneMasked: '+33 6•• ••• •24',
    phone: '+33618442224',
    mandateLocked: true
  },
  {
    id: 'B-02',
    name: 'James W.',
    city: 'London',
    country: 'EU',
    budget: 2_600_000,
    currency: 'AED',
    intent: { fr: 'Cash, Dubai Hills 3 ch.', en: 'Cash, Dubai Hills 3 bed', ar: 'نقداً، دبي هيلز ثلاث غرف' },
    listingId: 'M-DXB-22',
    listingTitle: { fr: '3 ch. Dubai Hills Park', en: '3 bed Dubai Hills Park', ar: 'ثلاث غرف دبي هيلز بارك' },
    score: 88,
    phoneMasked: '+971 5• ••• ••62',
    phone: '+971504412262',
    mandateLocked: true
  },
  {
    id: 'B-03',
    name: 'Fatima Z.',
    city: 'Riyadh',
    country: 'GCC',
    budget: 19_000_000,
    currency: 'AED',
    intent: { fr: 'Family office, Palm ou Saadiyat', en: 'Family office, Palm or Saadiyat', ar: 'مكتب عائلي، النخلة أو السعديات' },
    listingId: 'M-AUH-04',
    listingTitle: { fr: 'Villa Saadiyat Grove', en: 'Saadiyat Grove villa', ar: 'فيلا السعديات غروف' },
    score: 84,
    phoneMasked: '+966 5• ••• ••40',
    phone: '+966501187740',
    mandateLocked: false
  },
  {
    id: 'B-04',
    name: 'Amine R.',
    city: 'Casablanca',
    country: 'MA',
    budget: 9_200_000,
    currency: 'MAD',
    intent: { fr: 'Primo villa Bouskoura', en: 'First villa in Bouskoura', ar: 'أول فيلا في بوسكورة' },
    listingId: 'M-BSK-01',
    listingTitle: { fr: 'Villa Bouskoura Golf — 5 ch.', en: 'Bouskoura Golf villa — 5 bed', ar: 'فيلا بوسكورة غولف — 5 غرف' },
    score: 86,
    phoneMasked: '+212 6•• ••• •41',
    phone: '+212661204841',
    mandateLocked: false
  }
];

export const DAILY_SEED: DailyAction[] = [
  {
    id: 'pitch',
    title: { fr: 'Pitcher un mandat ouvert', en: 'Pitch an open mandate', ar: 'تقديم عرض على وكالة مفتوحة' },
    detail: {
      fr: 'Villa Bouskoura Golf attend depuis 5,5 h — 2 pitches déjà reçus.',
      en: 'Bouskoura Golf villa has waited 5.5 h — 2 pitches already in.',
      ar: 'فيلا بوسكورة غولف تنتظر منذ 5.5 ساعات — عرضان مستلمان.'
    },
    done: false
  },
  {
    id: 'whatsapp',
    title: { fr: 'Relancer un acheteur chaud', en: 'Follow up a hot buyer', ar: 'متابعة مشترٍ ساخن' },
    detail: {
      fr: 'Sofia L. — score 91, visite Californie à confirmer.',
      en: 'Sofia L. — score 91, Californie viewing to confirm.',
      ar: 'صوفيا ل. — درجة 91، زيارة كاليفورنيا للتأكيد.'
    },
    done: false
  },
  {
    id: 'visit',
    title: { fr: 'Confirmer une visite programmée', en: 'Confirm a scheduled viewing', ar: 'تأكيد زيارة مبرمجة' },
    detail: {
      fr: 'Aujourd’hui 11:00 — Villa contemporaine Californie.',
      en: 'Today 11:00 — Contemporary villa Californie.',
      ar: 'اليوم 11:00 — فيلا معاصرة كاليفورنيا.'
    },
    done: false
  }
];

/** Traditional agency split kept by the agent: 40–50 %. Midpoint 45 %. */
export const TRADITIONAL_AGENT_KEEP = 0.45;
/** Tivela independent: agent keeps 85–90 % after platform fee. Default 88 %. */
export const TIVELA_AGENT_KEEP = 0.88;
export const TIVELA_PLATFORM_FEE = 0.12;

export function filterRadar(mandates: RadarMandate[], side: MarketSide, city: AgentCity | 'all'): RadarMandate[] {
  return mandates.filter((m) => {
    if (side !== 'all' && m.country !== side) return false;
    if (city !== 'all' && m.city !== city) return false;
    return true;
  });
}

export function grossCommission(price: number, ratePct: number): number {
  return price * (ratePct / 100);
}

export function traditionalNet(price: number, ratePct: number, keep = TRADITIONAL_AGENT_KEEP): number {
  return grossCommission(price, ratePct) * keep;
}

export function tivelaNet(price: number, ratePct: number, keep = TIVELA_AGENT_KEEP, cobrokerShare = 0): number {
  const afterPlatform = grossCommission(price, ratePct) * keep;
  return afterPlatform * (1 - cobrokerShare);
}

export function splitDelta(price: number, ratePct: number): { traditional: number; tivela: number; uplift: number } {
  const traditional = traditionalNet(price, ratePct);
  const tivela = tivelaNet(price, ratePct);
  return { traditional, tivela, uplift: tivela - traditional };
}

export function whatsappDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buyerScript(match: BuyerMatch, lang: ScriptLang): string {
  const title = match.listingTitle[lang];
  if (lang === 'ar') {
    return `مرحباً ${match.name}، أنا وكيل مستقل على Tivela. العقار ${title} يطابق ميزانيتكم (درجة ${match.score}). هل نؤكد زيارة؟`;
  }
  if (lang === 'en') {
    return `Hello ${match.name}, I am an independent Tivela agent. ${title} matches your brief (score ${match.score}). Shall we confirm a viewing?`;
  }
  return `Bonjour ${match.name}, je suis agent indépendant Tivela. ${title} correspond à votre recherche (score ${match.score}). Confirmons-nous une visite ?`;
}

export function buyerWhatsappHref(match: BuyerMatch, lang: ScriptLang): string {
  const text = buyerScript(match, lang);
  if (!match.mandateLocked) return `https://wa.me/?text=${encodeURIComponent(text)}`;
  return `https://wa.me/${whatsappDigits(match.phone)}?text=${encodeURIComponent(text)}`;
}

export function expectedMonthlyNet(closes: number, ticket: number, ratePct: number): number {
  return closes * tivelaNet(ticket, ratePct);
}
