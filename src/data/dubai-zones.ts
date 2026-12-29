/**
 * Sanitized Dubai zone aggregates — anonymized market medians only.
 * No listing titles, descriptions, URLs, or agency contacts.
 * Prices stored in AED per m² (converted from published AED/sqft medians).
 * Context: DLD-registered Q3 2026 community medians, Tivela aggregates.
 */

export type ZoneConfidence = 'high' | 'medium' | 'low';
export type ZoneAssetClass = 'apartment' | 'villa' | 'mixed' | 'land';

export interface LocalizedText {
  fr: string;
  en: string;
  ar: string;
}

export interface DubaiZoneAggregate {
  slug: string;
  city: 'dubai';
  cityLabel: LocalizedText;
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
}

const CITY: LocalizedText = { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' };

/** 1 m² = 10.76391041671 sq ft */
export const SQM_PER_SQFT = 10.76391041671;

export function aedSqftToSqm(aedPerSqft: number): number {
  return Math.round(aedPerSqft * SQM_PER_SQFT);
}

function band(median: number, spread = 0.16): { p25: number; p75: number } {
  return {
    p25: Math.round(median * (1 - spread)),
    p75: Math.round(median * (1 + spread))
  };
}

function zone(
  partial: Omit<DubaiZoneAggregate, 'city' | 'cityLabel' | 'country' | 'currency' | 'p25PricePerSqm' | 'p75PricePerSqm' | 'confidence'> & {
    spread?: number;
  }
): DubaiZoneAggregate {
  const { spread, ...rest } = partial;
  const { p25, p75 } = band(rest.medianPricePerSqm, spread);
  const confidence: ZoneConfidence = rest.sampleCount < 20 ? 'low' : rest.sampleCount < 80 ? 'medium' : 'high';
  return {
    ...rest,
    city: 'dubai',
    cityLabel: CITY,
    country: 'AE',
    currency: 'AED',
    p25PricePerSqm: p25,
    p75PricePerSqm: p75,
    confidence
  };
}

export const dubaiZones: DubaiZoneAggregate[] = [
  zone({
    slug: 'dubai-hills',
    name: { fr: 'Dubai Hills Estate', en: 'Dubai Hills Estate', ar: 'دبي هيلز' },
    assetClass: 'mixed',
    medianPricePerSqm: aedSqftToSqm(2279),
    grossYieldPct: 6.0,
    sampleCount: 487,
    yoyDeltaPct: -1.6,
    lat: 25.108,
    lng: 55.246,
    nearbySlugs: ['emirates-hills', 'meydan', 'jvc'],
    description: {
      fr: 'Master-plan familial autour d’un golf 18 trous, d’un parc central et d’écoles internationales. Liquidité élevée sur appartements et villas.',
      en: 'Family master-plan around an 18-hole golf course, a central park and international schools. High liquidity across apartments and villas.',
      ar: 'مخطط عائلي حول ملعب غولف بـ18 حفرة وحديقة مركزية ومدارس دولية. سيولة مرتفعة على الشقق والفلل.'
    }
  }),
  zone({
    slug: 'palm-jumeirah',
    name: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخيل جميرا' },
    assetClass: 'mixed',
    medianPricePerSqm: aedSqftToSqm(2928),
    grossYieldPct: 5.1,
    sampleCount: 228,
    yoyDeltaPct: -6.4,
    lat: 25.112,
    lng: 55.139,
    nearbySlugs: ['dubai-marina', 'dubai-hills'],
    spread: 0.2,
    description: {
      fr: 'Île résidentielle à plages privées. Prime patrimoniale élevée ; les médianes d’appartements et de villas Signature restent distinctes.',
      en: 'Residential island with private beaches. High wealth premium; apartment and Signature-villa medians remain distinct.',
      ar: 'جزيرة سكنية بشواطئ خاصة. علاوة ثروة مرتفعة؛ تبقى متوسطات الشقق وفلل Signature منفصلة.'
    }
  }),
  zone({
    slug: 'downtown-dubai',
    name: { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' },
    assetClass: 'apartment',
    medianPricePerSqm: aedSqftToSqm(2712),
    grossYieldPct: 5.9,
    sampleCount: 524,
    yoyDeltaPct: -4.0,
    lat: 25.197,
    lng: 55.274,
    nearbySlugs: ['business-bay', 'creek-harbour', 'meydan'],
    description: {
      fr: 'Cœur vertical de Dubaï : tours résidentielles, demande locative internationale et rotation élevée des studios aux penthouses.',
      en: 'Dubai’s vertical core: residential towers, international rental demand and high turnover from studios to penthouses.',
      ar: 'القلب العمودي لدبي: أبراج سكنية وطلب إيجاري دولي ودوران مرتفع من الاستوديوهات إلى البنتهاوس.'
    }
  }),
  zone({
    slug: 'dubai-marina',
    name: { fr: 'Dubai Marina', en: 'Dubai Marina', ar: 'مرسى دبي' },
    assetClass: 'apartment',
    medianPricePerSqm: aedSqftToSqm(2072),
    grossYieldPct: 5.4,
    sampleCount: 550,
    yoyDeltaPct: 11.2,
    lat: 25.08,
    lng: 55.14,
    nearbySlugs: ['palm-jumeirah', 'jvc', 'dubai-hills'],
    description: {
      fr: 'Front de mer vertical : tours sur la marina, promenade et rendements locatifs parmi les plus lisibles des quartiers établis.',
      en: 'Vertical waterfront: marina towers, promenade and some of the most readable rental yields among established districts.',
      ar: 'واجهة بحرية عمودية: أبراج على المرسى وكورنيش وعوائد إيجارية من الأوضح بين الأحياء الراسخة.'
    }
  }),
  zone({
    slug: 'business-bay',
    name: { fr: 'Business Bay', en: 'Business Bay', ar: 'الخليج التجاري' },
    assetClass: 'apartment',
    medianPricePerSqm: aedSqftToSqm(1723),
    grossYieldPct: 6.4,
    sampleCount: 989,
    yoyDeltaPct: -3.9,
    lat: 25.185,
    lng: 55.267,
    nearbySlugs: ['downtown-dubai', 'creek-harbour', 'meydan'],
    description: {
      fr: 'Quartier d’affaires au bord du canal : stock profond, locataires corporate et ticket d’entrée inférieur à Downtown.',
      en: 'Canal-side business district: deep stock, corporate tenants and a lower entry ticket than Downtown.',
      ar: 'حي أعمال على ضفاف القناة: مخزون عميق ومستأجرو شركات وتذكرة دخول أدنى من وسط المدينة.'
    }
  }),
  zone({
    slug: 'jvc',
    name: { fr: 'Jumeirah Village Circle', en: 'Jumeirah Village Circle', ar: 'قرية جميرا الدائرية' },
    assetClass: 'apartment',
    medianPricePerSqm: aedSqftToSqm(1200),
    grossYieldPct: 7.2,
    sampleCount: 2468,
    yoyDeltaPct: -2.8,
    lat: 25.065,
    lng: 55.209,
    nearbySlugs: ['dubai-hills', 'dubai-marina', 'meydan'],
    description: {
      fr: 'Communauté à fort volume de transactions. Ticket accessible, rendement brut supérieur à la moyenne des zones prime.',
      en: 'High-volume transaction community. Accessible ticket, gross yield above the prime-district average.',
      ar: 'مجتمع بحجم معاملات مرتفع. تذكرة ميسّرة وعائد إجمالي أعلى من متوسط المناطق الفاخرة.'
    }
  }),
  zone({
    slug: 'creek-harbour',
    name: { fr: 'Dubai Creek Harbour', en: 'Dubai Creek Harbour', ar: 'خور دبي' },
    assetClass: 'apartment',
    medianPricePerSqm: aedSqftToSqm(2397),
    grossYieldPct: 5.8,
    sampleCount: 767,
    yoyDeltaPct: -3.9,
    lat: 25.205,
    lng: 55.348,
    nearbySlugs: ['downtown-dubai', 'business-bay', 'meydan'],
    description: {
      fr: 'Nouveau front de creek : tours récentes, réserve naturelle et potentiel d’appréciation lié à la livraison du master-plan.',
      en: 'New creek waterfront: recent towers, nature reserve and appreciation potential tied to master-plan delivery.',
      ar: 'واجهة خور جديدة: أبراج حديثة ومحمية طبيعية وإمكان ارتفاع مرتبط بتسليم المخطط.'
    }
  }),
  zone({
    slug: 'emirates-hills',
    name: { fr: 'Emirates Hills', en: 'Emirates Hills', ar: 'تلال الإمارات' },
    assetClass: 'villa',
    medianPricePerSqm: aedSqftToSqm(3712),
    grossYieldPct: 3.8,
    sampleCount: 42,
    yoyDeltaPct: 4.0,
    lat: 25.068,
    lng: 55.171,
    nearbySlugs: ['dubai-hills', 'palm-jumeirah', 'dubai-marina'],
    spread: 0.22,
    description: {
      fr: 'Enclave de villas sur golf. Stock rare, ticket patrimonial, rendement locatif structurellement plus bas que les tours.',
      en: 'Golf villa enclave. Rare stock, wealth ticket, structurally lower rental yield than the towers.',
      ar: 'جيب فلل على الغولف. مخزون نادر وتذكرة ثروة وعائد إيجاري أدنى هيكلياً من الأبراج.'
    }
  }),
  zone({
    slug: 'meydan',
    name: { fr: 'Meydan', en: 'Meydan', ar: 'ميدان' },
    assetClass: 'mixed',
    medianPricePerSqm: aedSqftToSqm(2055),
    grossYieldPct: 6.1,
    sampleCount: 310,
    yoyDeltaPct: 4.8,
    lat: 25.157,
    lng: 55.3,
    nearbySlugs: ['downtown-dubai', 'creek-harbour', 'dubai-hills'],
    description: {
      fr: 'Corridor Meydan / MBR City : appartements et villas, desserte renforcée, dynamique de prix plus ferme que plusieurs zones prime au T3 2026.',
      en: 'Meydan / MBR City corridor: apartments and villas, stronger access, firmer Q3 2026 price momentum than several prime districts.',
      ar: 'ممر ميدان / مدينة محمد بن راشد: شقق وفلل ووصول معزّز وزخم أسعار أقوى من عدة مناطق فاخرة في الربع الثالث 2026.'
    }
  })
];

export function getDubaiZone(slug: string): DubaiZoneAggregate | undefined {
  return dubaiZones.find((z) => z.slug === slug);
}
