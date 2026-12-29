/**
 * Sanitized Morocco zone aggregates — anonymized market medians only.
 * No listing titles, descriptions, URLs, or agency contacts.
 * Prices in MAD per m². IPAI city movement lives in ipai-anchors.ts
 * (the index does not publish dirham levels).
 *
 * Hygiene:
 * - Souissi apartments (~27 900 MAD/m²) are a separate series from Souissi villa land.
 * - sampleCount < 20 ⇒ confidence 'low'.
 * - Existing seed/neighborhoods.ts slugs are preserved.
 */

import type { LocalizedText, ZoneAssetClass, ZoneConfidence } from './dubai-zones';

export type { LocalizedText, ZoneAssetClass, ZoneConfidence };

export interface MoroccoZoneAggregate {
  slug: string;
  city: string;
  cityLabel: LocalizedText;
  name: LocalizedText;
  country: 'MA';
  currency: 'MAD';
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

const CITIES: Record<string, LocalizedText> = {
  casablanca: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  rabat: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
  marrakech: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
  tanger: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
  agadir: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' },
  mohammedia: { fr: 'Mohammedia', en: 'Mohammedia', ar: 'المحمدية' },
  'el-jadida': { fr: 'El Jadida', en: 'El Jadida', ar: 'الجديدة' },
  fes: { fr: 'Fès', en: 'Fes', ar: 'فاس' },
  kenitra: { fr: 'Kénitra', en: 'Kenitra', ar: 'القنيطرة' },
  meknes: { fr: 'Meknès', en: 'Meknes', ar: 'مكناس' },
  oujda: { fr: 'Oujda', en: 'Oujda', ar: 'وجدة' }
};

function band(median: number, spread = 0.15): { p25: number; p75: number } {
  return {
    p25: Math.round(median * (1 - spread)),
    p75: Math.round(median * (1 + spread))
  };
}

function zone(
  partial: Omit<MoroccoZoneAggregate, 'cityLabel' | 'country' | 'currency' | 'p25PricePerSqm' | 'p75PricePerSqm' | 'confidence'> & {
    spread?: number;
  }
): MoroccoZoneAggregate {
  const { spread, ...rest } = partial;
  const { p25, p75 } = band(rest.medianPricePerSqm, spread);
  const confidence: ZoneConfidence = rest.sampleCount < 20 ? 'low' : rest.sampleCount < 50 ? 'medium' : 'high';
  return {
    ...rest,
    cityLabel: CITIES[rest.city] ?? { fr: rest.city, en: rest.city, ar: rest.city },
    country: 'MA',
    currency: 'MAD',
    p25PricePerSqm: p25,
    p75PricePerSqm: p75,
    confidence
  };
}

export const moroccoZones: MoroccoZoneAggregate[] = [
  zone({
    slug: 'anfa-prestige',
    city: 'casablanca',
    name: { fr: 'Casa Anfa', en: 'Casa Anfa', ar: 'أنفا' },
    assetClass: 'mixed',
    medianPricePerSqm: 24500,
    grossYieldPct: 4.3,
    sampleCount: 86,
    yoyDeltaPct: 0.4,
    lat: 33.583,
    lng: -7.641,
    nearbySlugs: ['californie', 'val-danfa', 'cfc', 'ain-diab'],
    description: {
      fr: 'Prolongement résidentiel autour du golf urbain et de Casablanca Finance City. Demande patrimoniale soutenue sur villas et résidences.',
      en: 'Residential extension around the urban golf and Casablanca Finance City. Sustained wealth demand for villas and residences.',
      ar: 'امتداد سكني حول الغولف الحضري والمركز المالي للدار البيضاء. طلب ثروة مستمر على الفلل والإقامات.'
    }
  }),
  zone({
    slug: 'bouskoura-golf',
    city: 'casablanca',
    name: { fr: 'Bouskoura Golf City', en: 'Bouskoura Golf City', ar: 'بوسكورة جولف سيتي' },
    assetClass: 'villa',
    medianPricePerSqm: 15800,
    grossYieldPct: 4.9,
    sampleCount: 74,
    yoyDeltaPct: -0.6,
    lat: 33.4696,
    lng: -7.677,
    nearbySlugs: ['dar-bouazza-ocean', 'californie', 'sidi-maarouf'],
    description: {
      fr: 'Lotissements de villas autour du golf 18 trous. Clientèle familiale et MRE, ticket inférieur à Anfa pour une surface habitable plus large.',
      en: 'Villa estates around the 18-hole golf. Family and MRE demand, lower ticket than Anfa for a larger living area.',
      ar: 'مجمعات فلل حول ملعب الغولف بـ18 حفرة. طلب عائلي ومغاربة العالم، تذكرة أدنى من أنفا لمساحة أوسع.'
    }
  }),
  zone({
    slug: 'californie',
    city: 'casablanca',
    name: { fr: 'Californie', en: 'Californie', ar: 'كاليفورنيا' },
    assetClass: 'villa',
    medianPricePerSqm: 21000,
    grossYieldPct: 4.5,
    sampleCount: 61,
    yoyDeltaPct: -0.8,
    lat: 33.545,
    lng: -7.633,
    nearbySlugs: ['anfa-prestige', 'gauthier', 'racine', 'polo'],
    description: {
      fr: 'Adresse historique de villas à jardins, ambassades et allées plantées, à dix minutes du centre.',
      en: 'Historic garden-villa address, embassies and tree-lined lanes, ten minutes from downtown.',
      ar: 'عنوان تاريخي لفلل بحدائق وسفارات وأزقة مزروعة، على بعد عشر دقائق من الوسط.'
    }
  }),
  zone({
    slug: 'racine',
    city: 'casablanca',
    name: { fr: 'Racine', en: 'Racine', ar: 'راسين' },
    assetClass: 'apartment',
    medianPricePerSqm: 22800,
    grossYieldPct: 4.4,
    sampleCount: 92,
    yoyDeltaPct: 0.2,
    lat: 33.588,
    lng: -7.632,
    nearbySlugs: ['gauthier', 'californie', 'maarif', 'bourgogne'],
    description: {
      fr: 'Triangle Racine–Gauthier–Maarif : appartements de standing, commerces de proximité et liquidité locative élevée.',
      en: 'Racine–Gauthier–Maarif triangle: premium apartments, local retail and high rental liquidity.',
      ar: 'مثلث راسين–غوتيي–المعاريف: شقق راقية وتجارة قرب وسيولة إيجارية مرتفعة.'
    }
  }),
  zone({
    slug: 'gauthier',
    city: 'casablanca',
    name: { fr: 'Gauthier', en: 'Gauthier', ar: 'غوتيي' },
    assetClass: 'apartment',
    medianPricePerSqm: 18600,
    grossYieldPct: 4.7,
    sampleCount: 108,
    yoyDeltaPct: 0.1,
    lat: 33.589,
    lng: -7.626,
    nearbySlugs: ['racine', 'maarif', 'bourgogne', 'cil'],
    description: {
      fr: 'Quartier central d’immeubles des années 1930–70 réhabilités, forte demande de cadres et professions libérales.',
      en: 'Central district of rehabilitated 1930s–70s buildings, strong demand from professionals.',
      ar: 'حي وسط من عمارات الثلاثينيات–السبعينيات المعاد تأهيلها، طلب قوي من الأطر والمهن الحرة.'
    }
  }),
  zone({
    slug: 'cil',
    city: 'casablanca',
    name: { fr: 'CIL', en: 'CIL', ar: 'سي آي إل' },
    assetClass: 'apartment',
    medianPricePerSqm: 16800,
    grossYieldPct: 5.0,
    sampleCount: 97,
    yoyDeltaPct: 0.0,
    lat: 33.575,
    lng: -7.641,
    nearbySlugs: ['maarif', 'gauthier', 'oasis', 'sidi-maarouf'],
    description: {
      fr: 'Résidentiel familial entre Maarif et Oasis. Appartements traversants, écoles et accès rapide à l’autoroute urbaine.',
      en: 'Family residential pocket between Maarif and Oasis. Through-apartments, schools and quick urban-motorway access.',
      ar: 'جيب سكني عائلي بين المعاريف والوازيس. شقق متقاطعة ومدارس ووصول سريع للطريق الحضري.'
    }
  }),
  zone({
    slug: 'dar-bouazza-ocean',
    city: 'casablanca',
    name: { fr: 'Dar Bouazza', en: 'Dar Bouazza', ar: 'دار بوعزة' },
    assetClass: 'mixed',
    medianPricePerSqm: 17200,
    grossYieldPct: 5.1,
    sampleCount: 68,
    yoyDeltaPct: 0.6,
    lat: 33.533,
    lng: -7.783,
    nearbySlugs: ['ain-diab', 'bouskoura-golf'],
    description: {
      fr: 'Front de mer sud : villas vue océan et résidences balnéaires, demande saisonnière et MRE.',
      en: 'Southern seafront: ocean-view villas and seaside residences, seasonal and MRE demand.',
      ar: 'الواجهة البحرية الجنوبية: فلل بإطلالة محيط وإقامات ساحلية، طلب موسمي ومغاربة العالم.'
    }
  }),
  zone({
    slug: 'ain-diab',
    city: 'casablanca',
    name: { fr: 'Aïn Diab', en: 'Ain Diab', ar: 'عين الذئاب' },
    assetClass: 'apartment',
    medianPricePerSqm: 19800,
    grossYieldPct: 4.6,
    sampleCount: 81,
    yoyDeltaPct: 0.3,
    lat: 33.593,
    lng: -7.678,
    nearbySlugs: ['anfa-prestige', 'dar-bouazza-ocean', 'bourgogne'],
    description: {
      fr: 'Corniche casablancaise : appartements vue mer, hôtellerie et promenade. Prime littorale nette vs l’intérieur.',
      en: 'Casablanca corniche: sea-view apartments, hotels and promenade. Clear coastal premium versus inland stock.',
      ar: 'كورنيش الدار البيضاء: شقق بإطلالة بحر وفنادق وممشى. علاوة ساحلية واضحة مقابل الداخل.'
    }
  }),
  zone({
    slug: 'bourgogne',
    city: 'casablanca',
    name: { fr: 'Bourgogne', en: 'Bourgogne', ar: 'بورغون' },
    assetClass: 'apartment',
    medianPricePerSqm: 17600,
    grossYieldPct: 4.8,
    sampleCount: 88,
    yoyDeltaPct: -0.1,
    lat: 33.596,
    lng: -7.641,
    nearbySlugs: ['ain-diab', 'racine', 'gauthier'],
    description: {
      fr: 'Quartier résidentiel ouest, proche corniche et CFC. Mix d’immeubles récents et de standing établi.',
      en: 'Western residential district, close to the corniche and CFC. Mix of recent buildings and established standing.',
      ar: 'حي سكني غربي قرب الكورنيش والمركز المالي. مزيج عمارات حديثة ومستوى قائم.'
    }
  }),
  zone({
    slug: 'maarif',
    city: 'casablanca',
    name: { fr: 'Maârif', en: 'Maarif', ar: 'المعاريف' },
    assetClass: 'apartment',
    medianPricePerSqm: 16200,
    grossYieldPct: 5.1,
    sampleCount: 134,
    yoyDeltaPct: 0.2,
    lat: 33.58,
    lng: -7.632,
    nearbySlugs: ['gauthier', 'racine', 'cil', 'oasis'],
    description: {
      fr: 'Cœur commerçant et résidentiel. Volume de transactions élevé, ticket plus accessible que Racine ou Anfa.',
      en: 'Retail and residential core. High transaction volume, more accessible ticket than Racine or Anfa.',
      ar: 'قلب تجاري وسكني. حجم معاملات مرتفع وتذكرة أيسر من راسين أو أنفا.'
    }
  }),
  zone({
    slug: 'oasis',
    city: 'casablanca',
    name: { fr: 'Oasis', en: 'Oasis', ar: 'الوازيس' },
    assetClass: 'mixed',
    medianPricePerSqm: 19200,
    grossYieldPct: 4.6,
    sampleCount: 57,
    yoyDeltaPct: -0.3,
    lat: 33.561,
    lng: -7.638,
    nearbySlugs: ['californie', 'cil', 'polo', 'maarif'],
    description: {
      fr: 'Tissu mixte villas et petits immeubles, rues calmes, demande familiale stable.',
      en: 'Mixed villa and low-rise fabric, quiet streets, stable family demand.',
      ar: 'نسيج مختلط من الفلل والعمارات المنخفضة، شوارع هادئة وطلب عائلي مستقر.'
    }
  }),
  zone({
    slug: 'polo',
    city: 'casablanca',
    name: { fr: 'Polo', en: 'Polo', ar: 'بولو' },
    assetClass: 'villa',
    medianPricePerSqm: 23200,
    grossYieldPct: 4.2,
    sampleCount: 44,
    yoyDeltaPct: -0.7,
    lat: 33.555,
    lng: -7.648,
    nearbySlugs: ['californie', 'oasis', 'anfa-prestige'],
    spread: 0.18,
    description: {
      fr: 'Enclave de villas autour du club. Stock limité, prime foncière élevée, rotation lente.',
      en: 'Villa enclave around the club. Limited stock, high land premium, slow turnover.',
      ar: 'جيب فلل حول النادي. مخزون محدود وعلاوة أرض مرتفعة ودوران بطيء.'
    }
  }),
  zone({
    slug: 'sidi-maarouf',
    city: 'casablanca',
    name: { fr: 'Sidi Maârouf', en: 'Sidi Maarouf', ar: 'سيدي معروف' },
    assetClass: 'apartment',
    medianPricePerSqm: 12400,
    grossYieldPct: 5.6,
    sampleCount: 121,
    yoyDeltaPct: 0.5,
    lat: 33.53,
    lng: -7.65,
    nearbySlugs: ['cil', 'bouskoura-golf', 'cfc'],
    description: {
      fr: 'Pôle tertiaire et résidentiel sud. Rendement locatif supérieur aux quartiers A, ticket d’entrée plus bas.',
      en: 'Southern office and residential hub. Higher rental yield than A-grade districts, lower entry ticket.',
      ar: 'قطب خدمات وسكن جنوبي. عائد إيجاري أعلى من أحياء الدرجة A وتذكرة دخول أدنى.'
    }
  }),
  zone({
    slug: 'cfc',
    city: 'casablanca',
    name: { fr: 'Casa Finance City', en: 'Casa Finance City', ar: 'المركز المالي للدار البيضاء' },
    assetClass: 'apartment',
    medianPricePerSqm: 21400,
    grossYieldPct: 4.5,
    sampleCount: 53,
    yoyDeltaPct: 0.4,
    lat: 33.575,
    lng: -7.66,
    nearbySlugs: ['anfa-prestige', 'ain-diab', 'bourgogne'],
    description: {
      fr: 'Quartier d’affaires labellisé : tours résidentielles neuves, locataires corporate et expatriés.',
      en: 'Labelled business district: new residential towers, corporate and expatriate tenants.',
      ar: 'حي أعمال مصنّف: أبراج سكنية جديدة ومستأجرون من الشركات والمغتربين.'
    }
  }),
  zone({
    slug: 'hermitage',
    city: 'casablanca',
    name: { fr: 'Hermitage', en: 'Hermitage', ar: 'الإرميتاج' },
    assetClass: 'villa',
    medianPricePerSqm: 20100,
    grossYieldPct: 4.4,
    sampleCount: 36,
    yoyDeltaPct: -0.5,
    lat: 33.548,
    lng: -7.655,
    nearbySlugs: ['californie', 'polo', 'oasis'],
    description: {
      fr: 'Villas et petites résidences entre Californie et Oasis. Demande patrimoniale, offre rare.',
      en: 'Villas and small residences between Californie and Oasis. Wealth demand, scarce supply.',
      ar: 'فلل وإقامات صغيرة بين كاليفورنيا والوازيس. طلب ثروة وعرض نادر.'
    }
  }),
  zone({
    slug: 'val-danfa',
    city: 'casablanca',
    name: { fr: 'Val d’Anfa', en: 'Val d’Anfa', ar: 'فال أنفا' },
    assetClass: 'mixed',
    medianPricePerSqm: 21800,
    grossYieldPct: 4.4,
    sampleCount: 49,
    yoyDeltaPct: 0.2,
    lat: 33.572,
    lng: -7.652,
    nearbySlugs: ['anfa-prestige', 'cfc', 'bourgogne'],
    description: {
      fr: 'Charnière Anfa–CFC : résidences récentes et villas, accès rapide à la corniche.',
      en: 'Anfa–CFC hinge: recent residences and villas, quick access to the corniche.',
      ar: 'مفصل أنفا–المركز المالي: إقامات حديثة وفلل ووصول سريع للكورنيش.'
    }
  }),

  zone({
    slug: 'souissi',
    city: 'rabat',
    name: { fr: 'Souissi — appartements', en: 'Souissi — apartments', ar: 'السويسي — شقق' },
    assetClass: 'apartment',
    medianPricePerSqm: 27900,
    grossYieldPct: 3.9,
    sampleCount: 64,
    yoyDeltaPct: -1.4,
    lat: 33.968,
    lng: -6.849,
    nearbySlugs: ['souissi-villas', 'hay-riad', 'les-orangers'],
    spread: 0.14,
    description: {
      fr: 'Série appartements uniquement. Médiane indicative ~27 900 MAD/m². Les terrains et villas de Souissi sont suivis à part.',
      en: 'Apartment series only. Indicative median ~27,900 MAD/m². Souissi villa land is tracked separately.',
      ar: 'سلسلة الشقق فقط. الوسيط الإرشادي نحو 27 900 درهم/م². أراضي وفلل السويسي تُتابع بشكل منفصل.'
    }
  }),
  zone({
    slug: 'souissi-villas',
    city: 'rabat',
    name: { fr: 'Souissi — terrains & villas', en: 'Souissi — villa land', ar: 'السويسي — أراضي وفلل' },
    assetClass: 'land',
    medianPricePerSqm: 9800,
    grossYieldPct: 2.6,
    sampleCount: 28,
    yoyDeltaPct: -2.4,
    lat: 33.961,
    lng: -6.842,
    nearbySlugs: ['souissi', 'hay-riad'],
    spread: 0.24,
    description: {
      fr: 'Série foncière / villas : prix au m² de terrain, non comparable aux appartements de Souissi. IPAI T3-2026 : villas Rabat −7,5 % t/t, terrains +5,2 %.',
      en: 'Land / villa series: price per m² of plot, not comparable to Souissi apartments. IPAI Q3 2026: Rabat villas −7.5% q/q, land +5.2%.',
      ar: 'سلسلة عقارية / فلل: السعر للمتر من الأرض، غير قابل للمقارنة مع شقق السويسي. IPAI الربع الثالث 2026: فلل الرباط −7.5٪، الأراضي +5.2٪.'
    }
  }),
  zone({
    slug: 'hay-riad',
    city: 'rabat',
    name: { fr: 'Hay Riad', en: 'Hay Riad', ar: 'حي الرياض' },
    assetClass: 'mixed',
    medianPricePerSqm: 17200,
    grossYieldPct: 4.6,
    sampleCount: 91,
    yoyDeltaPct: -1.8,
    lat: 33.955,
    lng: -6.87,
    nearbySlugs: ['souissi', 'agdal', 'les-orangers'],
    description: {
      fr: 'Quartier planifié : appartements, villas et administrations. Liquidité supérieure à Souissi, ticket plus large.',
      en: 'Planned district: apartments, villas and administrations. Higher liquidity than Souissi, wider ticket range.',
      ar: 'حي مخطط: شقق وفلل وإدارات. سيولة أعلى من السويسي ونطاق تذاكر أوسع.'
    }
  }),
  zone({
    slug: 'agdal',
    city: 'rabat',
    name: { fr: 'Agdal', en: 'Agdal', ar: 'أكدال' },
    assetClass: 'apartment',
    medianPricePerSqm: 18400,
    grossYieldPct: 4.8,
    sampleCount: 112,
    yoyDeltaPct: -2.2,
    lat: 33.998,
    lng: -6.85,
    nearbySlugs: ['hassan', 'hay-riad', 'les-orangers'],
    description: {
      fr: 'Centre résidentiel et universitaire. Appartements, commerces et demande locative étudiante et cadre.',
      en: 'Residential and university centre. Apartments, retail, student and professional rental demand.',
      ar: 'مركز سكني وجامعي. شقق وتجارة وطلب إيجاري طلابي ومهني.'
    }
  }),
  zone({
    slug: 'les-orangers',
    city: 'rabat',
    name: { fr: 'Les Orangers', en: 'Les Orangers', ar: 'الليمون' },
    assetClass: 'apartment',
    medianPricePerSqm: 23600,
    grossYieldPct: 4.1,
    sampleCount: 47,
    yoyDeltaPct: -1.6,
    lat: 34.012,
    lng: -6.838,
    nearbySlugs: ['souissi', 'hassan', 'agdal'],
    description: {
      fr: 'Adresse diplomatique et résidentielle. Stock d’appartements de standing, offre limitée.',
      en: 'Diplomatic and residential address. Premium apartment stock, limited supply.',
      ar: 'عنوان دبلوماسي وسكني. مخزون شقق راقية وعرض محدود.'
    }
  }),
  zone({
    slug: 'hassan',
    city: 'rabat',
    name: { fr: 'Hassan', en: 'Hassan', ar: 'حسان' },
    assetClass: 'apartment',
    medianPricePerSqm: 15800,
    grossYieldPct: 4.9,
    sampleCount: 73,
    yoyDeltaPct: -2.0,
    lat: 34.02,
    lng: -6.832,
    nearbySlugs: ['agdal', 'les-orangers'],
    description: {
      fr: 'Centre historique élargi : appartements, administrations et commerces. Ticket inférieur à Souissi et Orangers.',
      en: 'Wider historic centre: apartments, administrations and retail. Lower ticket than Souissi and Orangers.',
      ar: 'المركز التاريخي الموسّع: شقق وإدارات وتجارة. تذكرة أدنى من السويسي والليمون.'
    }
  }),

  zone({
    slug: 'palmeraie',
    city: 'marrakech',
    name: { fr: 'Palmeraie', en: 'Palmeraie', ar: 'النخيل' },
    assetClass: 'villa',
    medianPricePerSqm: 27500,
    grossYieldPct: 5.4,
    sampleCount: 58,
    yoyDeltaPct: 0.9,
    lat: 31.635,
    lng: -7.987,
    nearbySlugs: ['amelkis', 'ourika', 'hivernage'],
    description: {
      fr: 'Domaines de villas avec piscine, golfs et occupation saisonnière internationale.',
      en: 'Villa estates with pools, golf courses and international seasonal occupancy.',
      ar: 'ضياعات فلل بمسابح وملاعب غولف وإشغال موسمي دولي.'
    }
  }),
  zone({
    slug: 'gueliz',
    city: 'marrakech',
    name: { fr: 'Guéliz', en: 'Gueliz', ar: 'جيليز' },
    assetClass: 'apartment',
    medianPricePerSqm: 16800,
    grossYieldPct: 5.2,
    sampleCount: 104,
    yoyDeltaPct: 0.7,
    lat: 31.634,
    lng: -8.013,
    nearbySlugs: ['hivernage', 'targa', 'agdal-marrakech'],
    description: {
      fr: 'Ville nouvelle : appartements, commerces et location courte durée. Liquidité supérieure à la Palmeraie.',
      en: 'New town: apartments, retail and short-stay rental. Higher liquidity than the Palmeraie.',
      ar: 'المدينة الجديدة: شقق وتجارة وإيجار قصير الأمد. سيولة أعلى من النخيل.'
    }
  }),
  zone({
    slug: 'hivernage',
    city: 'marrakech',
    name: { fr: 'Hivernage', en: 'Hivernage', ar: 'إفرنان' },
    assetClass: 'mixed',
    medianPricePerSqm: 24000,
    grossYieldPct: 5.0,
    sampleCount: 52,
    yoyDeltaPct: 0.8,
    lat: 31.625,
    lng: -8.006,
    nearbySlugs: ['gueliz', 'palmeraie', 'agdal-marrakech'],
    description: {
      fr: 'Quartier des palaces, à pied de la médina. Résidences de standing et demande internationale permanente.',
      en: 'Palace district, walking distance to the medina. Premium residences and permanent international demand.',
      ar: 'حي القصور، على بعد خطوات من المدينة القديمة. إقامات راقية وطلب دولي دائم.'
    }
  }),
  zone({
    slug: 'amelkis',
    city: 'marrakech',
    name: { fr: 'Amelkis', en: 'Amelkis', ar: 'أملكيس' },
    assetClass: 'villa',
    medianPricePerSqm: 22600,
    grossYieldPct: 5.1,
    sampleCount: 33,
    yoyDeltaPct: 0.6,
    lat: 31.612,
    lng: -7.945,
    nearbySlugs: ['palmeraie', 'ourika', 'route-fes'],
    description: {
      fr: 'Golf résidentiel à l’est de la Palmeraie. Villas sur parcours, clientèle loisirs et résidence secondaire.',
      en: 'Residential golf east of the Palmeraie. Fairway villas, leisure and second-home clientele.',
      ar: 'غولف سكني شرق النخيل. فلل على الملعب وزبائن استجمام وإقامة ثانية.'
    }
  }),
  zone({
    slug: 'ourika',
    city: 'marrakech',
    name: { fr: 'Route de l’Ourika', en: 'Ourika Road', ar: 'طريق أوريكا' },
    assetClass: 'villa',
    medianPricePerSqm: 14200,
    grossYieldPct: 5.5,
    sampleCount: 41,
    yoyDeltaPct: 0.4,
    lat: 31.545,
    lng: -7.955,
    nearbySlugs: ['palmeraie', 'amelkis', 'targa'],
    description: {
      fr: 'Axe sud vers l’Atlas : villas et domaines, ticket inférieur à la Palmeraie, vues montagne.',
      en: 'Southern axis toward the Atlas: villas and estates, lower ticket than the Palmeraie, mountain views.',
      ar: 'المحور الجنوبي نحو الأطلس: فلل وضياعات، تذكرة أدنى من النخيل وإطلالات جبلية.'
    }
  }),
  zone({
    slug: 'targa',
    city: 'marrakech',
    name: { fr: 'Targa', en: 'Targa', ar: 'تاركة' },
    assetClass: 'mixed',
    medianPricePerSqm: 14800,
    grossYieldPct: 5.3,
    sampleCount: 46,
    yoyDeltaPct: 0.5,
    lat: 31.655,
    lng: -8.04,
    nearbySlugs: ['gueliz', 'route-fes', 'agdal-marrakech'],
    description: {
      fr: 'Extension ouest : résidences et villas récentes, accès aéroport, demande familiale.',
      en: 'Western extension: recent residences and villas, airport access, family demand.',
      ar: 'امتداد غربي: إقامات وفلل حديثة ووصول للمطار وطلب عائلي.'
    }
  }),
  zone({
    slug: 'route-fes',
    city: 'marrakech',
    name: { fr: 'Route de Fès', en: 'Fes Road', ar: 'طريق فاس' },
    assetClass: 'mixed',
    medianPricePerSqm: 13200,
    grossYieldPct: 5.6,
    sampleCount: 39,
    yoyDeltaPct: 0.3,
    lat: 31.668,
    lng: -7.96,
    nearbySlugs: ['palmeraie', 'targa', 'amelkis'],
    description: {
      fr: 'Axe nord-est : programmes récents, ticket plus accessible, rendement locatif supérieur à Guéliz.',
      en: 'North-east axis: recent schemes, more accessible ticket, higher rental yield than Gueliz.',
      ar: 'المحور الشمالي الشرقي: مشاريع حديثة وتذكرة أيسر وعائد إيجاري أعلى من جيليز.'
    }
  }),
  zone({
    slug: 'agdal-marrakech',
    city: 'marrakech',
    name: { fr: 'Agdal Marrakech', en: 'Agdal Marrakesh', ar: 'أكدال مراكش' },
    assetClass: 'apartment',
    medianPricePerSqm: 15400,
    grossYieldPct: 5.4,
    sampleCount: 44,
    yoyDeltaPct: 0.6,
    lat: 31.605,
    lng: -8.03,
    nearbySlugs: ['gueliz', 'hivernage', 'targa'],
    description: {
      fr: 'Quartier résidentiel sud de Guéliz. Appartements familiaux, écoles et commerces de proximité.',
      en: 'Residential district south of Gueliz. Family apartments, schools and local retail.',
      ar: 'حي سكني جنوب جيليز. شقق عائلية ومدارس وتجارة قرب.'
    }
  }),

  zone({
    slug: 'malabata',
    city: 'tanger',
    name: { fr: 'Malabata', en: 'Malabata', ar: 'مالاباطا' },
    assetClass: 'mixed',
    medianPricePerSqm: 18500,
    grossYieldPct: 5.2,
    sampleCount: 62,
    yoyDeltaPct: 0.1,
    lat: 35.775,
    lng: -5.783,
    nearbySlugs: ['californie-tanger', 'centre-tanger', 'cap-spartel'],
    description: {
      fr: 'Baie est : villas et résidences face au détroit, demande européenne et locale.',
      en: 'Eastern bay: villas and residences facing the strait, European and local demand.',
      ar: 'الخليج الشرقي: فلل وإقامات مواجهة للمضيق، طلب أوروبي ومحلي.'
    }
  }),
  zone({
    slug: 'californie-tanger',
    city: 'tanger',
    name: { fr: 'Californie Tanger', en: 'California Tangier', ar: 'كاليفورنيا طنجة' },
    assetClass: 'villa',
    medianPricePerSqm: 17200,
    grossYieldPct: 5.0,
    sampleCount: 38,
    yoyDeltaPct: 0.3,
    lat: 35.768,
    lng: -5.812,
    nearbySlugs: ['malabata', 'centre-tanger', 'iberia'],
    description: {
      fr: 'Collines résidentielles au-dessus de la baie. Villas, vues mer, offre plus rare que le centre.',
      en: 'Residential hills above the bay. Villas, sea views, scarcer supply than downtown.',
      ar: 'تلال سكنية فوق الخليج. فلل وإطلالات بحر وعرض أندر من الوسط.'
    }
  }),
  zone({
    slug: 'centre-tanger',
    city: 'tanger',
    name: { fr: 'Centre Tanger', en: 'Tangier Centre', ar: 'وسط طنجة' },
    assetClass: 'apartment',
    medianPricePerSqm: 14200,
    grossYieldPct: 5.5,
    sampleCount: 97,
    yoyDeltaPct: 0.2,
    lat: 35.776,
    lng: -5.804,
    nearbySlugs: ['iberia', 'malabata', 'californie-tanger'],
    description: {
      fr: 'Centre-ville et front de mer proche : appartements, commerces, ticket plus accessible que Malabata.',
      en: 'Downtown and near seafront: apartments, retail, more accessible ticket than Malabata.',
      ar: 'وسط المدينة والواجهة القريبة: شقق وتجارة وتذكرة أيسر من مالاباطا.'
    }
  }),
  zone({
    slug: 'iberia',
    city: 'tanger',
    name: { fr: 'Iberia', en: 'Iberia', ar: 'إيبيريا' },
    assetClass: 'apartment',
    medianPricePerSqm: 15600,
    grossYieldPct: 5.3,
    sampleCount: 54,
    yoyDeltaPct: 0.2,
    lat: 35.772,
    lng: -5.818,
    nearbySlugs: ['centre-tanger', 'californie-tanger'],
    description: {
      fr: 'Quartier résidentiel ouest du centre. Appartements familiaux, écoles, liquidité correcte.',
      en: 'Residential district west of downtown. Family apartments, schools, adequate liquidity.',
      ar: 'حي سكني غرب الوسط. شقق عائلية ومدارس وسيولة مقبولة.'
    }
  }),
  zone({
    slug: 'cap-spartel',
    city: 'tanger',
    name: { fr: 'Cap Spartel', en: 'Cape Spartel', ar: 'رأس سبارطيل' },
    assetClass: 'villa',
    medianPricePerSqm: 20800,
    grossYieldPct: 4.4,
    sampleCount: 14,
    yoyDeltaPct: 0.5,
    lat: 35.791,
    lng: -5.922,
    nearbySlugs: ['californie-tanger', 'malabata'],
    spread: 0.22,
    description: {
      fr: 'Pointe atlantique : villas rares. Échantillon faible (n < 20) — médiane indicative, confiance basse.',
      en: 'Atlantic cape: rare villas. Thin sample (n < 20) — indicative median, low confidence.',
      ar: 'الرأس الأطلسي: فلل نادرة. عيّنة ضعيفة (n < 20) — وسيط إرشادي وثقة منخفضة.'
    }
  }),

  zone({
    slug: 'founty',
    city: 'agadir',
    name: { fr: 'Founty', en: 'Founty', ar: 'فونتي' },
    assetClass: 'apartment',
    medianPricePerSqm: 16200,
    grossYieldPct: 5.4,
    sampleCount: 71,
    yoyDeltaPct: -0.2,
    lat: 30.398,
    lng: -9.598,
    nearbySlugs: ['haut-founty', 'marina-agadir', 'cite-suisse'],
    description: {
      fr: 'Front de baie : appartements vue mer, location saisonnière, demande européenne.',
      en: 'Bay front: sea-view apartments, seasonal rental, European demand.',
      ar: 'واجهة الخليج: شقق بإطلالة بحر وإيجار موسمي وطلب أوروبي.'
    }
  }),
  zone({
    slug: 'marina-agadir',
    city: 'agadir',
    name: { fr: 'Marina Agadir', en: 'Agadir Marina', ar: 'مارينا أكادير' },
    assetClass: 'apartment',
    medianPricePerSqm: 17800,
    grossYieldPct: 5.2,
    sampleCount: 48,
    yoyDeltaPct: -0.1,
    lat: 30.42,
    lng: -9.615,
    nearbySlugs: ['founty', 'haut-founty'],
    description: {
      fr: 'Bassin de plaisance et résidences neuves. Prime portuaire vs Founty intérieur.',
      en: 'Leisure harbour and new residences. Marina premium versus inland Founty.',
      ar: 'حوض ترفيهي وإقامات جديدة. علاوة المرسى مقابل فونتي الداخلية.'
    }
  }),
  zone({
    slug: 'haut-founty',
    city: 'agadir',
    name: { fr: 'Haut Founty', en: 'Haut Founty', ar: 'فونتي العليا' },
    assetClass: 'mixed',
    medianPricePerSqm: 18600,
    grossYieldPct: 5.0,
    sampleCount: 35,
    yoyDeltaPct: 0.1,
    lat: 30.405,
    lng: -9.585,
    nearbySlugs: ['founty', 'marina-agadir', 'cite-suisse'],
    description: {
      fr: 'Hauteurs résidentielles : villas et résidences, vues baie, ticket supérieur au front de mer dense.',
      en: 'Residential heights: villas and residences, bay views, higher ticket than the dense seafront.',
      ar: 'مرتفعات سكنية: فلل وإقامات وإطلالات خليج وتذكرة أعلى من الواجهة الكثيفة.'
    }
  }),
  zone({
    slug: 'cite-suisse',
    city: 'agadir',
    name: { fr: 'Cité Suisse', en: 'Cité Suisse', ar: 'الحي السويسري' },
    assetClass: 'apartment',
    medianPricePerSqm: 14900,
    grossYieldPct: 5.5,
    sampleCount: 42,
    yoyDeltaPct: -0.3,
    lat: 30.41,
    lng: -9.575,
    nearbySlugs: ['founty', 'haut-founty'],
    description: {
      fr: 'Quartier résidentiel établi. Appartements familiaux, ticket inférieur à Founty front de mer.',
      en: 'Established residential district. Family apartments, lower ticket than Founty seafront.',
      ar: 'حي سكني قائم. شقق عائلية وتذكرة أدنى من واجهة فونتي.'
    }
  }),

  zone({
    slug: 'mohammedia-centre',
    city: 'mohammedia',
    name: { fr: 'Mohammedia Centre', en: 'Mohammedia Centre', ar: 'وسط المحمدية' },
    assetClass: 'apartment',
    medianPricePerSqm: 11200,
    grossYieldPct: 5.4,
    sampleCount: 66,
    yoyDeltaPct: 0.3,
    lat: 33.686,
    lng: -7.383,
    nearbySlugs: ['mohammedia-plage', 'parc-mohammedia'],
    description: {
      fr: 'Centre-ville entre Casablanca et Rabat. Appartements familiaux, IPAI ville non publié — ancrage national.',
      en: 'Town centre between Casablanca and Rabat. Family apartments, city IPAI unpublished — national anchor.',
      ar: 'وسط المدينة بين الدار البيضاء والرباط. شقق عائلية، مؤشر المدينة غير منشور — مرساة وطنية.'
    }
  }),
  zone({
    slug: 'mohammedia-plage',
    city: 'mohammedia',
    name: { fr: 'Mohammedia Plage', en: 'Mohammedia Beach', ar: 'شاطئ المحمدية' },
    assetClass: 'mixed',
    medianPricePerSqm: 14800,
    grossYieldPct: 5.2,
    sampleCount: 51,
    yoyDeltaPct: 0.4,
    lat: 33.71,
    lng: -7.39,
    nearbySlugs: ['mohammedia-centre', 'parc-mohammedia'],
    description: {
      fr: 'Front de mer : appartements et villas balnéaires, demande week-end casablancaise.',
      en: 'Seafront: apartments and seaside villas, Casablanca weekend demand.',
      ar: 'واجهة بحرية: شقق وفلل ساحلية وطلب عطلة نهاية الأسبوع من الدار البيضاء.'
    }
  }),
  zone({
    slug: 'parc-mohammedia',
    city: 'mohammedia',
    name: { fr: 'Parc Mohammedia', en: 'Mohammedia Parc', ar: 'حديقة المحمدية' },
    assetClass: 'mixed',
    medianPricePerSqm: 12600,
    grossYieldPct: 5.3,
    sampleCount: 29,
    yoyDeltaPct: 0.2,
    lat: 33.695,
    lng: -7.37,
    nearbySlugs: ['mohammedia-centre', 'mohammedia-plage'],
    description: {
      fr: 'Tissu résidentiel autour du parc. Mix appartements et villas, liquidité moyenne.',
      en: 'Residential fabric around the park. Apartment and villa mix, medium liquidity.',
      ar: 'نسيج سكني حول الحديقة. مزيج شقق وفلل وسيولة متوسطة.'
    }
  }),

  zone({
    slug: 'el-jadida-centre',
    city: 'el-jadida',
    name: { fr: 'El Jadida Centre', en: 'El Jadida Centre', ar: 'وسط الجديدة' },
    assetClass: 'apartment',
    medianPricePerSqm: 9800,
    grossYieldPct: 5.7,
    sampleCount: 40,
    yoyDeltaPct: 0.5,
    lat: 33.254,
    lng: -8.506,
    nearbySlugs: ['mohammedia-plage'],
    description: {
      fr: 'Centre et cité portugaise élargie. IPAI T3-2026 : plus forte hausse trimestrielle des 10 villes (+2,2 %).',
      en: 'Centre and wider Portuguese city. IPAI Q3 2026: strongest quarterly rise of the 10 cities (+2.2%).',
      ar: 'الوسط والمدينة البرتغالية الموسّعة. IPAI الربع الثالث 2026: أقوى ارتفاع فصلي بين المدن العشر (+2.2٪).'
    }
  }),
  zone({
    slug: 'fes-ville-nouvelle',
    city: 'fes',
    name: { fr: 'Fès Ville Nouvelle', en: 'Fes Ville Nouvelle', ar: 'فاس المدينة الجديدة' },
    assetClass: 'apartment',
    medianPricePerSqm: 10500,
    grossYieldPct: 5.8,
    sampleCount: 77,
    yoyDeltaPct: 0.3,
    lat: 34.033,
    lng: -5.0,
    nearbySlugs: ['meknes-hamria'],
    description: {
      fr: 'Ville nouvelle : appartements, administrations, université. IPAI T3-2026 Fès −0,2 % t/t, +0,4 % a/a.',
      en: 'New town: apartments, administrations, university. IPAI Q3 2026 Fes −0.2% q/q, +0.4% y/y.',
      ar: 'المدينة الجديدة: شقق وإدارات وجامعة. IPAI الربع الثالث 2026 فاس −0.2٪ فصليًا و+0.4٪ سنويًا.'
    }
  }),
  zone({
    slug: 'kenitra-centre',
    city: 'kenitra',
    name: { fr: 'Kénitra Centre', en: 'Kenitra Centre', ar: 'وسط القنيطرة' },
    assetClass: 'apartment',
    medianPricePerSqm: 9200,
    grossYieldPct: 5.9,
    sampleCount: 58,
    yoyDeltaPct: 0.5,
    lat: 34.261,
    lng: -6.58,
    nearbySlugs: [],
    description: {
      fr: 'Centre administratif du Gharb. Ticket accessible, IPAI T3-2026 +0,2 % t/t.',
      en: 'Gharb administrative centre. Accessible ticket, IPAI Q3 2026 +0.2% q/q.',
      ar: 'المركز الإداري للغرب. تذكرة ميسّرة، IPAI الربع الثالث 2026 +0.2٪ فصليًا.'
    }
  }),
  zone({
    slug: 'meknes-hamria',
    city: 'meknes',
    name: { fr: 'Hamria', en: 'Hamria', ar: 'حمرية' },
    assetClass: 'apartment',
    medianPricePerSqm: 8900,
    grossYieldPct: 6.0,
    sampleCount: 45,
    yoyDeltaPct: -0.3,
    lat: 33.895,
    lng: -5.547,
    nearbySlugs: ['fes-ville-nouvelle'],
    description: {
      fr: 'Quartier résidentiel de Meknès. IPAI T3-2026 ville −0,5 % t/t, −1,1 % a/a.',
      en: 'Meknes residential district. IPAI Q3 2026 city −0.5% q/q, −1.1% y/y.',
      ar: 'حي سكني بمكناس. IPAI الربع الثالث 2026 للمدينة −0.5٪ فصليًا و−1.1٪ سنويًا.'
    }
  }),
  zone({
    slug: 'oujda-centre',
    city: 'oujda',
    name: { fr: 'Oujda Centre', en: 'Oujda Centre', ar: 'وسط وجدة' },
    assetClass: 'apartment',
    medianPricePerSqm: 7800,
    grossYieldPct: 6.2,
    sampleCount: 16,
    yoyDeltaPct: 1.1,
    lat: 34.681,
    lng: -1.908,
    nearbySlugs: [],
    description: {
      fr: 'Centre oriental. Échantillon encore mince (n < 20) — confiance basse. IPAI T3-2026 +0,6 % t/t.',
      en: 'Eastern centre. Still-thin sample (n < 20) — low confidence. IPAI Q3 2026 +0.6% q/q.',
      ar: 'الوسط الشرقي. عيّنة ما تزال ضعيفة (n < 20) — ثقة منخفضة. IPAI الربع الثالث 2026 +0.6٪ فصليًا.'
    }
  })
];

export function getMoroccoZone(city: string, slug: string): MoroccoZoneAggregate | undefined {
  return moroccoZones.find((z) => z.city === city && z.slug === slug);
}
