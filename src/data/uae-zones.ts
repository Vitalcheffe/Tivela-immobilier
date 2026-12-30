/**
 * Sanitized UAE zone aggregates — anonymized market medians only.
 * Covers Dubai, Abu Dhabi, Ras Al Khaimah and Sharjah prime corridors.
 * Prices stored in AED per m². Dubai rows reuse the DLD community series
 * from dubai-zones.ts; other emirates use published 2026 transaction or
 * asking-price references, marked indicative.
 */

import {
  dubaiZones,
  type DubaiZoneAggregate,
  type LocalizedText,
  type ZoneAssetClass,
  type ZoneConfidence
} from './dubai-zones';

export type UaeEmirate = 'dubai' | 'abu-dhabi' | 'ras-al-khaimah' | 'sharjah';

export interface UaeZoneAggregate {
  slug: string;
  city: UaeEmirate;
  cityLabel: LocalizedText;
  emirate: UaeEmirate;
  emirateLabel: LocalizedText;
  name: LocalizedText;
  country: 'AE';
  currency: 'AED';
  assetClass: ZoneAssetClass;
  medianPricePerSqm: number;
  p25PricePerSqm: number;
  p75PricePerSqm: number;
  grossYieldPct: number;
  sampleCount: number;
  confidence: ZoneConfidence;
  yoyDeltaPct: number;
  lat: number;
  lng: number;
  nearbySlugs: string[];
  description: LocalizedText;
  /** Buyer-side registration / transfer fee used by the carte comparator. */
  transferFeeRate: number;
}

const EMIRATES: Record<UaeEmirate, LocalizedText> = {
  dubai: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
  'abu-dhabi': { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
  'ras-al-khaimah': { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
  sharjah: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' }
};

/** Indicative buyer-side transfer fees by emirate (market practice, 2026). */
export const UAE_TRANSFER_FEE: Record<UaeEmirate, number> = {
  dubai: 0.04,
  'abu-dhabi': 0.02,
  'ras-al-khaimah': 0.02,
  sharjah: 0.02
};

function band(median: number, spread = 0.16): { p25: number; p75: number } {
  return {
    p25: Math.round(median * (1 - spread)),
    p75: Math.round(median * (1 + spread))
  };
}

function fromDubai(zone: DubaiZoneAggregate): UaeZoneAggregate {
  return {
    ...zone,
    city: 'dubai',
    emirate: 'dubai',
    emirateLabel: EMIRATES.dubai,
    transferFeeRate: UAE_TRANSFER_FEE.dubai
  };
}

function zone(
  partial: Omit<
    UaeZoneAggregate,
    'cityLabel' | 'emirateLabel' | 'country' | 'currency' | 'p25PricePerSqm' | 'p75PricePerSqm' | 'confidence' | 'transferFeeRate'
  > & { spread?: number }
): UaeZoneAggregate {
  const { spread, ...rest } = partial;
  const { p25, p75 } = band(rest.medianPricePerSqm, spread);
  const confidence: ZoneConfidence = rest.sampleCount < 20 ? 'low' : rest.sampleCount < 80 ? 'medium' : 'high';
  return {
    ...rest,
    cityLabel: EMIRATES[rest.city],
    emirateLabel: EMIRATES[rest.emirate],
    country: 'AE',
    currency: 'AED',
    p25PricePerSqm: p25,
    p75PricePerSqm: p75,
    confidence,
    transferFeeRate: UAE_TRANSFER_FEE[rest.emirate]
  };
}

const extraUaeZones: UaeZoneAggregate[] = [
  zone({
    slug: 'saadiyat-island',
    city: 'abu-dhabi',
    emirate: 'abu-dhabi',
    name: { fr: 'Saadiyat Island', en: 'Saadiyat Island', ar: 'جزيرة السعديات' },
    assetClass: 'mixed',
    medianPricePerSqm: 37946,
    grossYieldPct: 5.2,
    sampleCount: 1861,
    yoyDeltaPct: 8.4,
    lat: 24.545,
    lng: 54.434,
    nearbySlugs: ['yas-island', 'al-reem-island'],
    spread: 0.18,
    description: {
      fr: 'Île culturelle d’Abu Dhabi : plages, musées et résidences branded. Médiane appartements 2026 élevée, ticket patrimonial, frais ADM inférieurs à Dubaï.',
      en: 'Abu Dhabi’s cultural island: beaches, museums and branded residences. High 2026 apartment median, wealth ticket, ADM fees below Dubai.',
      ar: 'جزيرة أبوظبي الثقافية: شواطئ ومتاحف وإقامات بعلامات. وسيط شقق 2026 مرتفع وتذكرة ثروة ورسوم أدنى من دبي.'
    }
  }),
  zone({
    slug: 'yas-island',
    city: 'abu-dhabi',
    emirate: 'abu-dhabi',
    name: { fr: 'Yas Island', en: 'Yas Island', ar: 'جزيرة ياس' },
    assetClass: 'mixed',
    medianPricePerSqm: 25461,
    grossYieldPct: 6.4,
    sampleCount: 4166,
    yoyDeltaPct: 9.1,
    lat: 24.488,
    lng: 54.607,
    nearbySlugs: ['saadiyat-island', 'al-reem-island'],
    description: {
      fr: 'Île de loisirs : F1, parcs et marina. Liquidité locative familiale, ticket inférieur à Saadiyat, rendement plus lisible.',
      en: 'Leisure island: F1, parks and marina. Family rental liquidity, lower ticket than Saadiyat, more readable yield.',
      ar: 'جزيرة ترفيه: فورمولا 1 وحدائق ومرسى. سيولة إيجارية عائلية وتذكرة أدنى من السعديات وعائد أوضح.'
    }
  }),
  zone({
    slug: 'al-reem-island',
    city: 'abu-dhabi',
    emirate: 'abu-dhabi',
    name: { fr: 'Al Reem Island', en: 'Al Reem Island', ar: 'جزيرة الريم' },
    assetClass: 'apartment',
    medianPricePerSqm: 18652,
    grossYieldPct: 6.8,
    sampleCount: 6199,
    yoyDeltaPct: 7.6,
    lat: 24.498,
    lng: 54.406,
    nearbySlugs: ['saadiyat-island', 'yas-island'],
    description: {
      fr: 'Front de tours face à Abu Dhabi downtown. Volume de transactions le plus profond de la capitale, ticket d’entrée plus accessible.',
      en: 'Tower waterfront facing downtown Abu Dhabi. The capital’s deepest transaction volume, more accessible entry ticket.',
      ar: 'واجهة أبراج مقابل وسط أبوظبي. أعمق حجم معاملات في العاصمة وتذكرة دخول أيسر.'
    }
  }),
  zone({
    slug: 'al-marjan-island',
    city: 'ras-al-khaimah',
    emirate: 'ras-al-khaimah',
    name: { fr: 'Al Marjan Island', en: 'Al Marjan Island', ar: 'جزيرة المرجان' },
    assetClass: 'mixed',
    medianPricePerSqm: 28550,
    grossYieldPct: 7.1,
    sampleCount: 214,
    yoyDeltaPct: 11.4,
    lat: 25.678,
    lng: 55.742,
    nearbySlugs: ['maryam-island', 'creek-harbour'],
    spread: 0.2,
    description: {
      fr: 'Corridor Wynn / Al Marjan : îles artificielles, hôtellerie et résidences en front de mer. Prime de rareté dans les Émirats du Nord.',
      en: 'Wynn / Al Marjan corridor: artificial islands, hospitality and seafront residences. Scarcity premium in the Northern Emirates.',
      ar: 'ممر وين / المرجان: جزر اصطناعية وضيافة وإقامات على البحر. علاوة ندرة في الإمارات الشمالية.'
    }
  }),
  zone({
    slug: 'aljada',
    city: 'sharjah',
    emirate: 'sharjah',
    name: { fr: 'Aljada', en: 'Aljada', ar: 'الجادة' },
    assetClass: 'apartment',
    medianPricePerSqm: 12020,
    grossYieldPct: 7.4,
    sampleCount: 168,
    yoyDeltaPct: 4.2,
    lat: 25.318,
    lng: 55.478,
    nearbySlugs: ['maryam-island', 'creek-harbour'],
    description: {
      fr: 'Master-plan de Charjah : appartements, commerces et accès rapide vers Dubaï. Ticket d’entrée parmi les plus bas du corridor EAU.',
      en: 'Sharjah master-plan: apartments, retail and quick Dubai access. One of the lowest entry tickets on the UAE corridor.',
      ar: 'مخطط الشارقة: شقق وتجارة ووصول سريع إلى دبي. من أدنى تذاكر الدخول على الممر الإماراتي.'
    }
  }),
  zone({
    slug: 'maryam-island',
    city: 'sharjah',
    emirate: 'sharjah',
    name: { fr: 'Maryam Island', en: 'Maryam Island', ar: 'جزيرة مريم' },
    assetClass: 'apartment',
    medianPricePerSqm: 11710,
    grossYieldPct: 7.0,
    sampleCount: 96,
    yoyDeltaPct: 3.8,
    lat: 25.367,
    lng: 55.378,
    nearbySlugs: ['aljada', 'creek-harbour'],
    description: {
      fr: 'Île résidentielle de Charjah face au Golfe. Front de mer plus calme que Dubaï, rendement locatif soutenu, frais d’émirat à 2 %.',
      en: 'Sharjah residential island facing the Gulf. Quieter waterfront than Dubai, supported rental yield, 2% emirate fees.',
      ar: 'جزيرة سكنية في الشارقة مواجهة للخليج. واجهة أهدأ من دبي وعائد إيجاري مدعوم ورسوم إمارة 2٪.'
    }
  })
];

export const uaeZones: UaeZoneAggregate[] = [...dubaiZones.map(fromDubai), ...extraUaeZones];

export const UAE_EMIRATES: { slug: UaeEmirate; label: LocalizedText }[] = (
  ['dubai', 'abu-dhabi', 'ras-al-khaimah', 'sharjah'] as UaeEmirate[]
).map((slug) => ({ slug, label: EMIRATES[slug] }));

export function getUaeZone(slug: string): UaeZoneAggregate | undefined {
  return uaeZones.find((z) => z.slug === slug);
}

export function getUaeZonesByEmirate(emirate: UaeEmirate): UaeZoneAggregate[] {
  return uaeZones.filter((z) => z.emirate === emirate);
}
