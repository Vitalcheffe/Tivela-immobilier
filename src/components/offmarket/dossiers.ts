import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import type { CurrencyCode, RateTable } from '@/lib/types';
import { intlTag, type BudgetTier, type HubFilter, type OffMarketCurrency, type OffMarketLocale, type TicketFilter } from './locale';

export interface LocalizedText {
  fr: string;
  en: string;
  ar: string;
}

export interface ComparableRow {
  label: LocalizedText;
  value: LocalizedText;
}

export interface OffMarketDossier {
  id: string;
  slug: string;
  hub: Exclude<HubFilter, 'all'>;
  image: string;
  gallery: string[];
  price: number;
  currency: CurrencyCode;
  yieldNet: number;
  surfaceMin: number;
  surfaceMax: number;
  bedrooms: number;
  title: LocalizedText;
  teaser: LocalizedText;
  city: LocalizedText;
  district: LocalizedText;
  typology: LocalizedText;
  address: LocalizedText;
  floorplans: LocalizedText;
  motivation: LocalizedText;
  specs: LocalizedText[];
  corridorLow: number;
  corridorHigh: number;
  comparables: ComparableRow[];
  diligence: LocalizedText[];
}

export const OFF_MARKET_DOSSIERS: OffMarketDossier[] = [
  {
    id: 'bouskoura-golf',
    slug: 'villa-golf-prive-bouskoura',
    hub: 'MA',
    image: '/media/editorial/aerial-villa-pool.jpg',
    gallery: ['/media/editorial/aerial-villa-pool.jpg', '/media/editorial/villa-horizon.jpg', '/media/editorial/interior-pool-view.jpg'],
    price: 28_000_000,
    currency: 'MAD',
    yieldNet: 3.4,
    surfaceMin: 980,
    surfaceMax: 1140,
    bedrooms: 6,
    title: {
      fr: 'Villa Golf Privé Bouskoura',
      en: 'Private Golf Villa, Bouskoura',
      ar: 'فيلا الغولف الخاصة بوسكورة'
    },
    teaser: {
      fr: 'Compound contemporain en lisière de golf, volumes doubles hauteurs, piscine linéaire et pavillon d’amis. Adresse exacte retenue.',
      en: 'Contemporary compound on the golf edge: double-height volumes, linear pool and guest pavilion. Exact address withheld.',
      ar: 'مجمّع معاصر على حافة الغولف: فراغات مزدوجة الارتفاع ومسبح خطي وجناح ضيوف. العنوان الدقيق محجوب.'
    },
    city: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
    district: { fr: 'Corridor golf · Grand Casablanca', en: 'Golf corridor · Greater Casablanca', ar: 'ممر الغولف · الدار البيضاء الكبرى' },
    typology: { fr: 'Villa de golf', en: 'Golf villa', ar: 'فيلا غولف' },
    address: {
      fr: 'Allée privée du Golf Vert, Bouskoura — parcelle d’angle, accès contrôlé. Coordonnées cadastrales remises après visite.',
      en: 'Private Golf Vert lane, Bouskoura — corner plot, controlled access. Cadastral coordinates released after viewing.',
      ar: 'ممر الغولف الأخضر الخاص، بوسكورة — قطعة زاوية بدخول مراقب. الإحداثيات العقارية تُسلَّم بعد الزيارة.'
    },
    floorplans: {
      fr: 'RDC réception 186 m², cuisine professionnelle, suite parentale 74 m². Étage : 4 suites. Sous-sol : spa, cinéma, cave. Pavillon d’amis 92 m².',
      en: 'Ground-floor reception 186 sqm, professional kitchen, primary suite 74 sqm. Upper floor: 4 suites. Lower level: spa, cinema, cellar. Guest pavilion 92 sqm.',
      ar: 'طابق أرضي للاستقبال 186 م² ومطبخ مهني وجناح رئيسي 74 م². الطابق العلوي: 4 أجنحة. القبو: سبا وسينما وقبو. جناح الضيوف 92 م².'
    },
    motivation: {
      fr: 'Cession familiale après relocation du principal. Calendrier souple, préférence pour un acquéreur unique, hors diffusion portails.',
      en: 'Family disposal after the principal’s relocation. Flexible timing, preference for a single buyer, no portal distribution.',
      ar: 'تصرّف عائلي بعد انتقال المالك. جدول مرن، وتفضيل مشترٍ واحد دون نشر على البوابات.'
    },
    specs: [
      { fr: 'Parcelle 2 450 m², orientation sud-ouest', en: 'Plot 2,450 sqm, south-west orientation', ar: 'قطعة 2 450 م²، توجيه جنوب غربي' },
      { fr: 'Piscine 18 × 4 m, pool-house, forage déclaré', en: '18 × 4 m pool, pool house, declared well', ar: 'مسبح 18 × 4 م، بيت مسبح، بئر مصرّح' },
      { fr: 'Groupe électrogène, fibre, local technique climatisation VRV', en: 'Generator, fibre, VRV plant room', ar: 'مولد كهرباء وألياف وغرفة تكييف VRV' }
    ],
    corridorLow: 25_800_000,
    corridorHigh: 28_000_000,
    comparables: [
      {
        label: { fr: 'Golf Bouskoura · villa 900–1 100 m²', en: 'Bouskoura golf · 900–1,100 sqm villa', ar: 'غولف بوسكورة · فيلا 900–1 100 م²' },
        value: { fr: '24–31 M MAD · indicatif', en: 'MAD 24–31m · indicative', ar: '24–31 مليون درهم · استرشادي' }
      },
      {
        label: { fr: 'Délai médian de cession discrète', en: 'Median discreet disposal time', ar: 'الوسيط الزمني للتصرف المتحفّظ' },
        value: { fr: '94 jours', en: '94 days', ar: '94 يوماً' }
      }
    ],
    diligence: [
      { fr: 'Titre ANCFCC et plan cadastral à jour', en: 'Current ANCFCC title and cadastral plan', ar: 'رسم عقاري ANCFCC ومخطط مساحي محدّثان' },
      { fr: 'Permis d’habiter et conformité piscine', en: 'Occupancy permit and pool compliance', ar: 'رخصة السكن ومطابقة المسبح' },
      { fr: 'Quittance syndic / charges de golf des 24 derniers mois', en: 'HOA / golf charges for the last 24 months', ar: 'وصولات اتحاد الملاك / رسوم الغولف لآخر 24 شهراً' }
    ]
  },
  {
    id: 'palmeraie-domaine',
    slug: 'domaine-palmeraie-marrakech',
    hub: 'MA',
    image: '/media/editorial/riad-pool.jpg',
    gallery: ['/media/editorial/riad-pool.jpg', '/media/editorial/morocco-palmeraie.jpg', '/media/editorial/villa-lumen.jpg'],
    price: 34_000_000,
    currency: 'MAD',
    yieldNet: 4.1,
    surfaceMin: 1600,
    surfaceMax: 1850,
    bedrooms: 8,
    title: {
      fr: 'Domaine Palmeraie Marrakech',
      en: 'Palmeraie Estate, Marrakech',
      ar: 'ضيعة النخيل مراكش'
    },
    teaser: {
      fr: 'Domaine planté, bassins et pavillons, vue Atlas. Destiné à une famille ou un family office, jamais listé en vitrine.',
      en: 'Planted estate with basins and pavilions, Atlas view. Held for a family or family office, never window-listed.',
      ar: 'ضيعة مزروعة بأحواض وأجنحة وإطلالة على الأطلس. محفوظة لعائلة أو مكتب عائلي، دون عرض في الواجهة.'
    },
    city: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    district: { fr: 'Palmeraie · route de Fès', en: 'Palmeraie · Fès road', ar: 'النخيل · طريق فاس' },
    typology: { fr: 'Domaine', en: 'Estate', ar: 'ضيعة' },
    address: {
      fr: 'Piste privée Palmeraie nord, Marrakech — enceinte 1,8 ha, gardiennage 24/7. Plan de bornage après NDA.',
      en: 'Private north Palmeraie track, Marrakech — 1.8 ha enclosure, 24/7 guarding. Boundary plan after NDA.',
      ar: 'مسلك خاص شمال النخيل، مراكش — سور 1.8 هكتار وحراسة على مدار الساعة. مخطط الحدود بعد اتفاقية السرية.'
    },
    floorplans: {
      fr: 'Maison principale 620 m², deux riads d’hôtes, orangerie, hammam. Circulation en galeries ombragées.',
      en: 'Main house 620 sqm, two guest riads, orangery, hammam. Circulation through shaded galleries.',
      ar: 'المنزل الرئيسي 620 م² ورياضان للضيوف وبيت برتقال وحمّام. الحركة عبر أروقة مظللة.'
    },
    motivation: {
      fr: 'Arbitrage patrimonial. Le vendeur accepte une data room courte et refuse toute visite groupée.',
      en: 'Portfolio reallocation. The seller accepts a short data room and refuses group viewings.',
      ar: 'إعادة تخصيص ثروة. يقبل البائع غرفة بيانات قصيرة ويرفض الزيارات الجماعية.'
    },
    specs: [
      { fr: '1,8 ha plantés, puits et bassin de rétention', en: '1.8 ha planted, well and retention basin', ar: '1.8 هكتار مزروعة وبئر وحوض احتجاز' },
      { fr: '8 suites, personnel logé sur site', en: '8 suites, staff housed on site', ar: '8 أجنحة وطاقم مقيم في الموقع' },
      { fr: 'Accès hélicoptère de courtoisie à 12 min', en: 'Courtesy helipad access within 12 min', ar: 'مهبط مروحية للمجاملة على بعد 12 دقيقة' }
    ],
    corridorLow: 31_200_000,
    corridorHigh: 34_000_000,
    comparables: [
      {
        label: { fr: 'Palmeraie · domaines 1,5–2 ha', en: 'Palmeraie · 1.5–2 ha estates', ar: 'النخيل · ضيع 1.5–2 هكتار' },
        value: { fr: '29–38 M MAD · indicatif', en: 'MAD 29–38m · indicative', ar: '29–38 مليون درهم · استرشادي' }
      },
      {
        label: { fr: 'Rendement locatif saisonnier net observé', en: 'Observed seasonal net rental yield', ar: 'العائد الإيجاري الموسمي الصافي المرصود' },
        value: { fr: '3,6–4,4 %', en: '3.6–4.4%', ar: '3.6–4.4 ٪' }
      }
    ],
    diligence: [
      { fr: 'Titre foncier, bornage et servitudes d’eau', en: 'Land title, boundaries and water easements', ar: 'الرسم العقاري والحدود وحقوق الارتفاق المائية' },
      { fr: 'Autorisations d’exploitation des pavillons', en: 'Pavilion operating authorisations', ar: 'تراخيص تشغيل الأجنحة' },
      { fr: 'Audit irrigation et consommation électrique 12 mois', en: 'Irrigation and 12-month power audit', ar: 'تدقيق الري واستهلاك الكهرباء لـ 12 شهراً' }
    ]
  },
  {
    id: 'anfa-penthouse',
    slug: 'penthouse-corniche-anfa',
    hub: 'MA',
    image: '/media/editorial/interior-luxe.jpg',
    gallery: ['/media/editorial/interior-luxe.jpg', '/media/editorial/penthouse-suite.jpg', '/media/editorial/interior-sunlit.jpg'],
    price: 16_500_000,
    currency: 'MAD',
    yieldNet: 4.6,
    surfaceMin: 420,
    surfaceMax: 480,
    bedrooms: 4,
    title: {
      fr: 'Penthouse Corniche Anfa',
      en: 'Corniche Penthouse, Anfa',
      ar: 'بنتهاوس كورنيش أنفا'
    },
    teaser: {
      fr: 'Dernier étage, double terrasse Atlantique, hall privatif. Volume rare sur la corniche, circulation limitée.',
      en: 'Top floor, dual Atlantic terraces, private lobby. Rare volume on the corniche, limited circulation.',
      ar: 'الطابق الأخير وشرفتان على الأطلسي وبهو خاص. حجم نادر على الكورنيش وتداول محدود.'
    },
    city: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    district: { fr: 'Anfa · Corniche', en: 'Anfa · Corniche', ar: 'أنفا · الكورنيش' },
    typology: { fr: 'Penthouse', en: 'Penthouse', ar: 'بنتهاوس' },
    address: {
      fr: 'Résidence confidentielle Corniche d’Anfa, Casablanca — étage 18, deux lots réunis. Numéro de lot après NDA.',
      en: 'Confidential Corniche Anfa residence, Casablanca — 18th floor, two combined lots. Lot number after NDA.',
      ar: 'إقامة سرية على كورنيش أنفا، الدار البيضاء — الطابق 18 وقطعتان مدمجتان. رقم القطعة بعد اتفاقية السرية.'
    },
    floorplans: {
      fr: 'Plateau 438 m² habitables + 62 m² de terrasses. Suite principale océan, bureau, cuisine séparée, 3 places parking.',
      en: '438 sqm living + 62 sqm terraces. Ocean primary suite, study, separate kitchen, 3 parking bays.',
      ar: '438 م² سكنية + 62 م² شرفات. جناح رئيسي على المحيط ومكتب ومطبخ منفصل و3 مواقف.'
    },
    motivation: {
      fr: 'Le propriétaire conserve un pied-à-terre à Rabat. Souhaite une cession silencieuse avant l’été.',
      en: 'The owner keeps a pied-à-terre in Rabat and wants a silent disposal before summer.',
      ar: 'يحتفظ المالك بسكن في الرباط ويريد تصرّفاً صامتاً قبل الصيف.'
    },
    specs: [
      { fr: 'Ascenseur privatif, double hauteur salon', en: 'Private lift, double-height living room', ar: 'مصعد خاص وصالة مزدوجة الارتفاع' },
      { fr: 'Menuiseries acoustiques, vue mer 270°', en: 'Acoustic joinery, 270° sea view', ar: 'نجارة عازلة وإطلالة بحر 270°' },
      { fr: 'Charges de copropriété communiquées en data room', en: 'Service charges released in the data room', ar: 'رسوم الملكية المشتركة تُعرض في غرفة البيانات' }
    ],
    corridorLow: 15_400_000,
    corridorHigh: 16_500_000,
    comparables: [
      {
        label: { fr: 'Corniche Anfa · penthouses 400 m²+', en: 'Anfa Corniche · 400 sqm+ penthouses', ar: 'كورنيش أنفا · بنتهاوس 400 م²+' },
        value: { fr: '14,8–18,2 M MAD · indicatif', en: 'MAD 14.8–18.2m · indicative', ar: '14.8–18.2 مليون درهم · استرشادي' }
      },
      {
        label: { fr: 'Prime de dernier étage observée', en: 'Observed top-floor premium', ar: 'علاوة الطابق الأخير المرصودة' },
        value: { fr: '+11 à +16 %', en: '+11 to +16%', ar: '+11 إلى +16 ٪' }
      }
    ],
    diligence: [
      { fr: 'Règlement de copropriété et PV d’assemblée', en: 'Co-ownership rules and AGM minutes', ar: 'نظام الملكية المشتركة ومحاضر الجمعية' },
      { fr: 'Titre et origine des deux lots fusionnés', en: 'Title and origin of the two merged lots', ar: 'الرسم وأصل القطعتين المدمجتين' },
      { fr: 'Diagnostic structure terrasses et étanchéité', en: 'Terrace structure and waterproofing survey', ar: 'تشخيص هيكل الشرفات والعزل المائي' }
    ]
  },
  {
    id: 'palm-villa',
    slug: 'waterfront-villa-palm-jumeirah',
    hub: 'AE',
    image: '/media/editorial/villa-glass-dusk.jpg',
    gallery: ['/media/editorial/villa-glass-dusk.jpg', '/media/editorial/dubai-palm.jpg', '/media/editorial/villa-white-pool.jpg'],
    price: 38_000_000,
    currency: 'AED',
    yieldNet: 4.8,
    surfaceMin: 1050,
    surfaceMax: 1220,
    bedrooms: 6,
    title: {
      fr: 'Waterfront Signature Villa Palm Jumeirah',
      en: 'Waterfront Signature Villa, Palm Jumeirah',
      ar: 'فيلا الواجهة المائية الموقّعة نخلة جميرا'
    },
    teaser: {
      fr: 'Villa signature frond, plage privée, ponton. Mandat direct, zéro republication sur les portails du Golfe.',
      en: 'Signature frond villa, private beach, pontoon. Direct mandate, no republication on Gulf portals.',
      ar: 'فيلا موقّعة على السعفة، شاطئ خاص ورصيف. تفويض مباشر دون إعادة نشر على بوابات الخليج.'
    },
    city: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    district: { fr: 'Palm Jumeirah · frond', en: 'Palm Jumeirah · frond', ar: 'نخلة جميرا · السعفة' },
    typology: { fr: 'Villa waterfront', en: 'Waterfront villa', ar: 'فيلا على الواجهة المائية' },
    address: {
      fr: 'Frond confidentielle, Palm Jumeirah, Dubaï — beach access privatif. Numéro de villa après preuve de fonds.',
      en: 'Confidential frond, Palm Jumeirah, Dubai — private beach access. Villa number after proof of funds.',
      ar: 'سعفة سرية، نخلة جميرا، دبي — وصول خاص إلى الشاطئ. رقم الفيلا بعد إثبات الأموال.'
    },
    floorplans: {
      fr: 'Sous-sol wellness, RDC réception mer, étage 5 suites. Staff wing indépendant, garage 4 voitures.',
      en: 'Wellness basement, sea-facing reception, 5 upper suites. Independent staff wing, 4-car garage.',
      ar: 'قبو عافية واستقبال مطل على البحر و5 أجنحة علوية. جناح طاقم مستقل ومرآب لأربع سيارات.'
    },
    motivation: {
      fr: 'Family office régional. Cession hors marché pour éviter l’affichage du prix au pied carré.',
      en: 'Regional family office. Off-market disposal to avoid publishing the price per square foot.',
      ar: 'مكتب عائلي إقليمي. تصرّف خارج السوق لتجنّب إعلان السعر للقدم المربعة.'
    },
    specs: [
      { fr: 'Plage privée ~22 m, ponton pour tender', en: 'Private beach ~22 m, tender pontoon', ar: 'شاطئ خاص نحو 22 م ورصيف لزورق' },
      { fr: 'Smart-home, cinéma, cave à vin climatisée', en: 'Smart home, cinema, climate wine room', ar: 'منزل ذكي وسينما وغرفة نبيذ مكيفة' },
      { fr: 'Service charges communiquées sous NDA', en: 'Service charges released under NDA', ar: 'رسوم الخدمة تُعرض بموجب اتفاقية السرية' }
    ],
    corridorLow: 35_400_000,
    corridorHigh: 38_000_000,
    comparables: [
      {
        label: { fr: 'Palm fronds · villas signature', en: 'Palm fronds · signature villas', ar: 'سعف النخلة · فيلات موقّعة' },
        value: { fr: '34–42 M AED · indicatif', en: 'AED 34–42m · indicative', ar: '34–42 مليون درهم إماراتي · استرشادي' }
      },
      {
        label: { fr: 'Prime beach + ponton', en: 'Beach + pontoon premium', ar: 'علاوة الشاطئ والرصيف' },
        value: { fr: '+8 à +13 %', en: '+8 to +13%', ar: '+8 إلى +13 ٪' }
      }
    ],
    diligence: [
      { fr: 'Titre DLD, Oqood le cas échéant, service charges', en: 'DLD title, Oqood if any, service charges', ar: 'سند دائرة الأراضي وعقد البيع إن وجد ورسوم الخدمة' },
      { fr: 'Permis Trakheesi / Madhmoun du mandat', en: 'Mandate Trakheesi / Madhmoun permit', ar: 'تصريح تراخيصي / مضمون للتفويض' },
      { fr: 'Survey ponton, seawall et assurance décennale', en: 'Pontoon, seawall and decennial insurance survey', ar: 'مسح الرصيف والجدار البحري والتأمين العشري' }
    ]
  },
  {
    id: 'saadiyat-sanctuary',
    slug: 'beachfront-sanctuary-saadiyat',
    hub: 'AE',
    image: '/media/editorial/villa-lumen.jpg',
    gallery: ['/media/editorial/villa-lumen.jpg', '/media/editorial/villa-pool-white.jpg', '/media/editorial/interior-living-white.jpg'],
    price: 24_000_000,
    currency: 'AED',
    yieldNet: 5.1,
    surfaceMin: 780,
    surfaceMax: 860,
    bedrooms: 5,
    title: {
      fr: 'Beachfront Sanctuary Saadiyat Island',
      en: 'Beachfront Sanctuary, Saadiyat Island',
      ar: 'ملاذ الواجهة البحرية جزيرة السعديات'
    },
    teaser: {
      fr: 'Villa basse, jardin dunaire, accès plage. Abu Dhabi culturel, circulation uniquement family offices.',
      en: 'Low villa, dune garden, beach access. Cultural Abu Dhabi, circulated only to family offices.',
      ar: 'فيلا منخفضة وحديقة كثبان ووصول إلى الشاطئ. أبوظبي الثقافية، تداول لمكاتب العائلات فقط.'
    },
    city: { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    district: { fr: 'Saadiyat Island', en: 'Saadiyat Island', ar: 'جزيرة السعديات' },
    typology: { fr: 'Villa beachfront', en: 'Beachfront villa', ar: 'فيلا على الشاطئ' },
    address: {
      fr: 'Enclave beachfront Saadiyat, Abu Dhabi — villa de second rang dunaire. Référence cadastrale après NDA.',
      en: 'Saadiyat beachfront enclave, Abu Dhabi — second-line dune villa. Cadastral reference after NDA.',
      ar: 'جيب الواجهة البحرية في السعديات، أبوظبي — فيلا الصف الثاني على الكثبان. المرجع المساحي بعد اتفاقية السرية.'
    },
    floorplans: {
      fr: 'RDC living traversant, 5 suites, studio art. Toit-terrasse technique, piscine 16 m, beach club à pied.',
      en: 'Through-living ground floor, 5 suites, art studio. Technical roof terrace, 16 m pool, walk to beach club.',
      ar: 'طابق أرضي معيشي نافذ و5 أجنحة واستوديو فني. سطح تقني ومسبح 16 م ونادٍ شاطئي سيراً.'
    },
    motivation: {
      fr: 'Le vendeur prépare une acquisition à RAK. Souhaite un closing discret, sans open house.',
      en: 'The seller is preparing a RAK acquisition and wants a discreet close, with no open house.',
      ar: 'يستعد البائع لاقتناء في رأس الخيمة ويريد إغلاقاً متحفّظاً دون يوم مفتوح.'
    },
    specs: [
      { fr: 'Parcelle 1 120 m², recul dunaire protégé', en: 'Plot 1,120 sqm, protected dune setback', ar: 'قطعة 1 120 م² وارتداد كثبان محمي' },
      { fr: '5 suites, studio, majlis indépendant', en: '5 suites, studio, independent majlis', ar: '5 أجنحة واستوديو ومجلس مستقل' },
      { fr: 'Accès plage à 90 secondes à pied', en: 'Beach access in a 90-second walk', ar: 'الوصول إلى الشاطئ سيراً في 90 ثانية' }
    ],
    corridorLow: 22_200_000,
    corridorHigh: 24_000_000,
    comparables: [
      {
        label: { fr: 'Saadiyat beach villas 750–900 m²', en: 'Saadiyat beach villas 750–900 sqm', ar: 'فيلات شاطئ السعديات 750–900 م²' },
        value: { fr: '21–27 M AED · indicatif', en: 'AED 21–27m · indicative', ar: '21–27 مليون درهم إماراتي · استرشادي' }
      },
      {
        label: { fr: 'Occupation saisonnière family office', en: 'Family-office seasonal occupancy', ar: 'إشغال موسمي لمكتب عائلي' },
        value: { fr: '62–74 %', en: '62–74%', ar: '62–74 ٪' }
      }
    ],
    diligence: [
      { fr: 'Titre Abu Dhabi DMT et community rules', en: 'Abu Dhabi DMT title and community rules', ar: 'سند بلدية أبوظبي وقواعد المجتمع' },
      { fr: 'Madhmoun / permis de commercialisation', en: 'Madhmoun / marketing permit', ar: 'مضمون / تصريح التسويق' },
      { fr: 'Étude recul côtier et assurance habitation', en: 'Coastal setback study and home insurance', ar: 'دراسة الارتداد الساحلي وتأمين السكن' }
    ]
  },
  {
    id: 'marjan-penthouse',
    slug: 'resort-penthouse-al-marjan',
    hub: 'AE',
    image: '/media/editorial/villa-pool-modern.jpg',
    gallery: ['/media/editorial/villa-pool-modern.jpg', '/media/editorial/dubai-marina.jpg', '/media/editorial/interior-open-plan.jpg'],
    price: 11_500_000,
    currency: 'AED',
    yieldNet: 6.2,
    surfaceMin: 310,
    surfaceMax: 360,
    bedrooms: 4,
    title: {
      fr: 'Resort Penthouse Al Marjan Island',
      en: 'Resort Penthouse, Al Marjan Island',
      ar: 'بنتهاوس المنتجع جزيرة المرجان'
    },
    teaser: {
      fr: 'Penthouse resort, rooftop plunge, vue lagon. Ticket d’entrée Golfe, dossier réservé aux liquidités vérifiées.',
      en: 'Resort penthouse, rooftop plunge, lagoon view. Gulf entry ticket, file reserved for verified liquidity.',
      ar: 'بنتهاوس منتجع ومسبح سطحي وإطلالة على البحيرة. تذكرة دخول خليجية، الملف محفوظ للسيولة الموثّقة.'
    },
    city: { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
    district: { fr: 'Al Marjan Island', en: 'Al Marjan Island', ar: 'جزيرة المرجان' },
    typology: { fr: 'Penthouse resort', en: 'Resort penthouse', ar: 'بنتهاوس منتجع' },
    address: {
      fr: 'Tour resort Al Marjan, Ras Al Khaimah — penthouse duplex, rooftop privatif. Numéro d’unité après NDA.',
      en: 'Al Marjan resort tower, Ras Al Khaimah — duplex penthouse, private rooftop. Unit number after NDA.',
      ar: 'برج منتجع المرجان، رأس الخيمة — بنتهاوس دوبلكس وسطح خاص. رقم الوحدة بعد اتفاقية السرية.'
    },
    floorplans: {
      fr: 'Duplex 328 m² + rooftop 46 m². 4 suites, cuisine show, plunge pool, 2 parkings.',
      en: 'Duplex 328 sqm + 46 sqm rooftop. 4 suites, show kitchen, plunge pool, 2 parking bays.',
      ar: 'دوبلكس 328 م² + سطح 46 م². 4 أجنحة ومطبخ عرض ومسبح غطس وموقفان.'
    },
    motivation: {
      fr: 'Investisseur sortant après livraison. Accepte un closing 45 jours si preuve de fonds immédiate.',
      en: 'Exiting investor after handover. Accepts a 45-day close if proof of funds is immediate.',
      ar: 'مستثمر خارج بعد التسليم. يقبل إغلاقاً خلال 45 يوماً إذا كان إثبات الأموال فورياً.'
    },
    specs: [
      { fr: 'Rooftop privatif, plunge 4 × 2,4 m', en: 'Private rooftop, 4 × 2.4 m plunge', ar: 'سطح خاص ومسبح غطس 4 × 2.4 م' },
      { fr: 'Gestion locative resort optionnelle', en: 'Optional resort rental management', ar: 'إدارة إيجار المنتجع اختيارية' },
      { fr: 'Vue lagon et skyline RAK', en: 'Lagoon and RAK skyline view', ar: 'إطلالة على البحيرة وأفق رأس الخيمة' }
    ],
    corridorLow: 10_600_000,
    corridorHigh: 11_500_000,
    comparables: [
      {
        label: { fr: 'Al Marjan · penthouses resort', en: 'Al Marjan · resort penthouses', ar: 'المرجان · بنتهاوسات المنتجع' },
        value: { fr: '9,8–12,6 M AED · indicatif', en: 'AED 9.8–12.6m · indicative', ar: '9.8–12.6 مليون درهم إماراتي · استرشادي' }
      },
      {
        label: { fr: 'Rendement net meublé observé', en: 'Observed furnished net yield', ar: 'العائد الصافي المفروش المرصود' },
        value: { fr: '5,6–6,5 %', en: '5.6–6.5%', ar: '5.6–6.5 ٪' }
      }
    ],
    diligence: [
      { fr: 'Oqood / titre RAK et snagging report', en: 'Oqood / RAK title and snagging report', ar: 'عقد البيع / سند رأس الخيمة وتقرير الملاحظات' },
      { fr: 'Service charges et sinking fund', en: 'Service charges and sinking fund', ar: 'رسوم الخدمة وصندوق الاحتياطي' },
      { fr: 'Contrat de gestion locative cessible', en: 'Assignable rental management contract', ar: 'عقد إدارة الإيجار القابل للتنازل' }
    ]
  }
];

export function pickText(locale: OffMarketLocale, value: LocalizedText): string {
  return value[locale];
}

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: OffMarketCurrency,
  rates: RateTable = FALLBACK_RATES
): number {
  return convert(amount, from, to, rates);
}

export function formatVaultPrice(
  amount: number,
  from: CurrencyCode,
  to: OffMarketCurrency,
  locale: OffMarketLocale,
  rates: RateTable = FALLBACK_RATES
): string {
  const converted = convertAmount(amount, from, to, rates);
  const formatted = new Intl.NumberFormat(intlTag(locale), {
    maximumFractionDigits: converted >= 1_000_000 ? 1 : 0,
    minimumFractionDigits: 0
  }).format(converted >= 1_000_000 ? converted / 1_000_000 : converted);
  if (converted >= 1_000_000) {
    if (locale === 'fr') return `${formatted} M ${to}`;
    if (locale === 'ar') return `${formatted} مليون ${to}`;
    return `${formatted}M ${to}`;
  }
  return `${formatted} ${to}`;
}

export function ticketBandMad(amount: number, currency: CurrencyCode, rates: RateTable = FALLBACK_RATES): TicketFilter {
  const mad = convert(amount, currency, 'MAD', rates);
  if (mad < 20_000_000) return 'core';
  if (mad < 40_000_000) return 'prime';
  return 'trophy';
}

export function matchesTicket(
  dossier: OffMarketDossier,
  ticket: TicketFilter,
  rates: RateTable = FALLBACK_RATES
): boolean {
  if (ticket === 'all') return true;
  return ticketBandMad(dossier.price, dossier.currency, rates) === ticket;
}

export function budgetTiersFor(): { id: BudgetTier; madMin: number; madMax: number | null }[] {
  return [
    { id: 'core', madMin: 5_000_000, madMax: 15_000_000 },
    { id: 'prime', madMin: 15_000_000, madMax: 40_000_000 },
    { id: 'trophy', madMin: 40_000_000, madMax: null }
  ];
}

export function formatBudgetTier(
  tier: BudgetTier,
  currency: OffMarketCurrency,
  locale: OffMarketLocale,
  rates: RateTable = FALLBACK_RATES
): string {
  const band = budgetTiersFor().find((item) => item.id === tier);
  if (!band) return tier;
  const min = convert(band.madMin, 'MAD', currency, rates);
  const max = band.madMax == null ? null : convert(band.madMax, 'MAD', currency, rates);
  const fmt = (value: number) =>
    new Intl.NumberFormat(intlTag(locale), { maximumFractionDigits: 0 }).format(Math.round(value / 1_000_000));
  if (max == null) {
    if (locale === 'fr') return `${fmt(min)} M+ ${currency}`;
    if (locale === 'ar') return `${fmt(min)} مليون+ ${currency}`;
    return `${fmt(min)}M+ ${currency}`;
  }
  if (locale === 'fr') return `${fmt(min)}–${fmt(max)} M ${currency}`;
  if (locale === 'ar') return `${fmt(min)}–${fmt(max)} مليون ${currency}`;
  return `${fmt(min)}–${fmt(max)}M ${currency}`;
}
