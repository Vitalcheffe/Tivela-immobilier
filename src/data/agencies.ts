/**
 * Annuaire vitrine des agences et conseillers partenaires Tivela.
 * Profils réalistes de démonstration — remplaçables depuis la table Supabase `agencies`
 * (slug, name, city, country, license_number, plan_tier, verified).
 * Aucun RC, ICE, numéro de licence officiel ou portrait n’est inventé.
 */

export type AgencyLocale = 'fr' | 'en' | 'ar';
export type Localized = Record<AgencyLocale, string>;

export type AgencyMarket = 'MA' | 'AE';
export type AgencyCity = 'casablanca' | 'rabat' | 'marrakech' | 'tanger' | 'dubai';
export type AgencyKind = 'agency' | 'independent';
export type AgencySpecialty = 'villas' | 'penthouses' | 'off_plan' | 'mre';
export type AgencyBadge = 'verified' | 'top_closer';
export type AgencyLanguage = 'fr' | 'en' | 'ar';
export type AgencyTier = 'starter' | 'pro' | 'enterprise';
export type ResponseFilter = 'under_1h' | 'under_4h' | 'same_day';
export type MandateFilter = 'any' | '5' | '10' | '15';

export interface AgencyTeamMember {
  initials: string;
  role: Localized;
}

export interface AgencyPortfolioItem {
  title: Localized;
  area: Localized;
  category: Localized;
  surface: string;
  image: string;
  collectionSlug?: string;
}

export interface AgencyProfile {
  slug: string;
  kind: AgencyKind;
  name: Localized;
  tagline: Localized;
  bio: Localized;
  city: AgencyCity;
  market: AgencyMarket;
  areas: Localized[];
  specialties: AgencySpecialty[];
  badges: AgencyBadge[];
  languages: AgencyLanguage[];
  responseHours: number;
  activeMandates: number;
  avgClosingDays: number;
  rating: number;
  reviewCount: number;
  licenseLabel: Localized;
  tier: AgencyTier;
  team: AgencyTeamMember[];
  portfolio: AgencyPortfolioItem[];
  coverImage: string;
  showcase: true;
}

export interface SellerZone {
  slug: string;
  city: AgencyCity;
  market: AgencyMarket;
  name: Localized;
  /** Prix indicatif au m² dans la devise du marché (MAD ou AED). */
  pricePerSqm: number;
  currency: 'MAD' | 'AED';
}

export const AGENCY_CITIES: { slug: AgencyCity; market: AgencyMarket; label: Localized }[] = [
  { slug: 'casablanca', market: 'MA', label: { fr: 'Casablanca / Bouskoura', en: 'Casablanca / Bouskoura', ar: 'الدار البيضاء / بوسكورة' } },
  { slug: 'rabat', market: 'MA', label: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' } },
  { slug: 'marrakech', market: 'MA', label: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' } },
  { slug: 'tanger', market: 'MA', label: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' } },
  { slug: 'dubai', market: 'AE', label: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' } }
];

export const SPECIALTY_LABELS: Record<AgencySpecialty, Localized> = {
  villas: { fr: 'Villas', en: 'Villas', ar: 'فلل' },
  penthouses: { fr: 'Penthouses', en: 'Penthouses', ar: 'بنتهاوس' },
  off_plan: { fr: 'Off-Plan', en: 'Off-plan', ar: 'على الخارطة' },
  mre: { fr: 'Conseil MRE', en: 'MRE advisory', ar: 'مواكبة مغاربة العالم' }
};

export const BADGE_LABELS: Record<AgencyBadge, Localized> = {
  verified: { fr: 'Vérifié Tivela', en: 'Tivela Verified', ar: 'موثّق من تيڤيلا' },
  top_closer: { fr: 'Top Closer', en: 'Top Closer', ar: 'الأكثر إغلاقاً' }
};

export const TIER_LABELS: Record<AgencyTier, Localized> = {
  starter: { fr: 'Partenaire', en: 'Partner', ar: 'شريك' },
  pro: { fr: 'Maison Pro', en: 'Pro house', ar: 'دار محترفة' },
  enterprise: { fr: 'Maison Signature', en: 'Signature house', ar: 'دار التوقيع' }
};

export const LANGUAGE_LABELS: Record<AgencyLanguage, string> = {
  fr: 'FR',
  en: 'EN',
  ar: 'AR'
};

const SHOWCASE_LICENSE: Localized = {
  fr: 'Dossier partenaire vérifié Tivela — licence professionnelle contrôlée avant publication',
  en: 'Tivela verified partner file — professional licence checked before publication',
  ar: 'ملف شريك موثّق لدى تيڤيلا — تُراجع الرخصة المهنية قبل النشر'
};

export const agencies: AgencyProfile[] = [
  {
    slug: 'maison-anfa-privee',
    kind: 'agency',
    name: { fr: 'Maison Anfa Privée', en: 'Maison Anfa Privée', ar: 'دار أنفا الخاصة' },
    tagline: {
      fr: 'Villas patrimoniales et résidences d’Anfa, pour familles et MRE.',
      en: 'Heritage villas and Anfa residences for families and returning Moroccans.',
      ar: 'فلل تراثية وإقامات أنفا للعائلات ومغاربة العالم.'
    },
    bio: {
      fr: 'Maison de courtage dédiée au croissant Anfa–Californie. Mandats discrets, visites sur rendez-vous, et un suivi écrit jusqu’à la signature chez le notaire.',
      en: 'A brokerage house focused on the Anfa–Californie crescent. Discreet mandates, visits by appointment, and written follow-up through to the notary.',
      ar: 'دار وساطة متخصصة في قوس أنفا–كاليفورنيا. تفويضات هادئة وزيارات بموعد ومتابعة مكتوبة حتى التوقيع لدى الموثق.'
    },
    city: 'casablanca',
    market: 'MA',
    areas: [
      { fr: 'Casa Anfa', en: 'Casa Anfa', ar: 'أنفا' },
      { fr: 'Californie', en: 'Californie', ar: 'كاليفورنيا' },
      { fr: 'Racine', en: 'Racine', ar: 'راسين' }
    ],
    specialties: ['villas', 'mre', 'penthouses'],
    badges: ['verified', 'top_closer'],
    languages: ['fr', 'en', 'ar'],
    responseHours: 1,
    activeMandates: 18,
    avgClosingDays: 42,
    rating: 4.9,
    reviewCount: 64,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'enterprise',
    team: [
      { initials: 'NA', role: { fr: 'Direction des mandats', en: 'Mandate director', ar: 'إدارة التفويضات' } },
      { initials: 'YK', role: { fr: 'Conseil MRE', en: 'MRE advisor', ar: 'مستشار مغاربة العالم' } },
      { initials: 'SB', role: { fr: 'Visites privées', en: 'Private viewings', ar: 'زيارات خاصة' } }
    ],
    portfolio: [
      {
        title: { fr: 'Villa patio — Californie', en: 'Patio villa — Californie', ar: 'فيلا بفناء — كاليفورنيا' },
        area: { fr: 'Californie', en: 'Californie', ar: 'كاليفورنيا' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '620 m²',
        image: '/media/editorial/villa-terrace-white.jpg'
      },
      {
        title: { fr: 'Résidence Anfa Céleste', en: 'Anfa Céleste Residence', ar: 'إقامة أنفا سيليست' },
        area: { fr: 'Casa Anfa', en: 'Casa Anfa', ar: 'أنفا' },
        category: { fr: 'Off-plan', en: 'Off-plan', ar: 'على الخارطة' },
        surface: '118–165 m²',
        image: '/media/editorial/villa-pool-white.jpg',
        collectionSlug: 'anfa-celeste'
      },
      {
        title: { fr: 'Appartement jardin — Anfa', en: 'Garden apartment — Anfa', ar: 'شقة بحديقة — أنفا' },
        area: { fr: 'Casa Anfa', en: 'Casa Anfa', ar: 'أنفا' },
        category: { fr: 'Location', en: 'Rental', ar: 'إيجار' },
        surface: '210 m²',
        image: '/media/editorial/interior-living-white.jpg',
        collectionSlug: 'anfa-garden-rent'
      }
    ],
    coverImage: '/media/editorial/villa-white-deck.jpg',
    showcase: true
  },
  {
    slug: 'cedres-golf-bouskoura',
    kind: 'agency',
    name: { fr: 'Cèdres & Golf Partners', en: 'Cèdres & Golf Partners', ar: 'شركاء الأرز والغولف' },
    tagline: {
      fr: 'Villas familiales autour du golf de Bouskoura.',
      en: 'Family villas around Bouskoura golf.',
      ar: 'فلل عائلية حول غولف بوسكورة.'
    },
    bio: {
      fr: 'Équipe locale pour les lotissements de Bouskoura Golf City et les lisières de Dar Bouazza. Lecture claire des charges, des écoles et des délais de mutation.',
      en: 'A local team for Bouskoura Golf City estates and the Dar Bouazza edges. Clear reading of charges, schools and transfer timelines.',
      ar: 'فريق محلي لمجمعات بوسكورة جولف سيتي وأطراف دار بوعزة. قراءة واضحة للرسوم والمدارس وآجال التفويت.'
    },
    city: 'casablanca',
    market: 'MA',
    areas: [
      { fr: 'Bouskoura Golf City', en: 'Bouskoura Golf City', ar: 'بوسكورة جولف سيتي' },
      { fr: 'Dar Bouazza', en: 'Dar Bouazza', ar: 'دار بوعزة' },
      { fr: 'Ville Verte', en: 'Ville Verte', ar: 'المدينة الخضراء' }
    ],
    specialties: ['villas', 'off_plan', 'mre'],
    badges: ['verified'],
    languages: ['fr', 'ar', 'en'],
    responseHours: 2,
    activeMandates: 14,
    avgClosingDays: 51,
    rating: 4.8,
    reviewCount: 41,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'pro',
    team: [
      { initials: 'LM', role: { fr: 'Associée fondatrice', en: 'Founding partner', ar: 'شريكة مؤسسة' } },
      { initials: 'HR', role: { fr: 'Mandats villas', en: 'Villa mandates', ar: 'تفويضات الفلل' } }
    ],
    portfolio: [
      {
        title: { fr: 'Villas Les Cèdres', en: 'Les Cèdres Villas', ar: 'فلل الأرز' },
        area: { fr: 'Bouskoura Golf', en: 'Bouskoura Golf', ar: 'بوسكورة جولف' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '320–450 m²',
        image: '/media/editorial/villa-timber-garden.jpg',
        collectionSlug: 'les-cedres-bouskoura'
      },
      {
        title: { fr: 'Terrain lisière du golf', en: 'Plot on the golf edge', ar: 'أرض على حافة الغولف' },
        area: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
        category: { fr: 'Terrain', en: 'Land', ar: 'أرض' },
        surface: '1 200 m²',
        image: '/media/editorial/villa-forest.jpg',
        collectionSlug: 'terrain-golf-bouskoura'
      }
    ],
    coverImage: '/media/editorial/villa-timber-drive.jpg',
    showcase: true
  },
  {
    slug: 'californie-private-desk',
    kind: 'independent',
    name: { fr: 'Californie Private Desk', en: 'Californie Private Desk', ar: 'مكتب كاليفورنيا الخاص' },
    tagline: {
      fr: 'Conseiller indépendant pour villas et hôtels particuliers.',
      en: 'Independent advisor for villas and townhouses.',
      ar: 'مستشار مستقل للفلل والقصور المدنية.'
    },
    bio: {
      fr: 'Pratique indépendante, un seul interlocuteur du premier appel à la remise des clés. Priorité aux mandats exclusifs de villas à jardin.',
      en: 'An independent practice with one counterpart from first call to key handover. Priority to exclusive garden-villa mandates.',
      ar: 'ممارسة مستقلة بمحاور واحد من أول اتصال حتى تسليم المفاتيح. أولوية لتفويضات الفلل ذات الحدائق.'
    },
    city: 'casablanca',
    market: 'MA',
    areas: [
      { fr: 'Californie', en: 'Californie', ar: 'كاليفورنيا' },
      { fr: 'Gauthier', en: 'Gauthier', ar: 'غوتييه' },
      { fr: 'Casa Anfa', en: 'Casa Anfa', ar: 'أنفا' }
    ],
    specialties: ['villas', 'mre'],
    badges: ['verified', 'top_closer'],
    languages: ['fr', 'en'],
    responseHours: 1,
    activeMandates: 7,
    avgClosingDays: 38,
    rating: 5,
    reviewCount: 29,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'pro',
    team: [{ initials: 'CD', role: { fr: 'Conseiller indépendant', en: 'Independent advisor', ar: 'مستشار مستقل' } }],
    portfolio: [
      {
        title: { fr: 'Hôtel particulier — Californie', en: 'Townhouse — Californie', ar: 'قصر مدني — كاليفورنيا' },
        area: { fr: 'Californie', en: 'Californie', ar: 'كاليفورنيا' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '540 m²',
        image: '/media/editorial/villa-glass-dusk.jpg'
      }
    ],
    coverImage: '/media/editorial/villa-dusk.jpg',
    showcase: true
  },
  {
    slug: 'rabat-patrimoine-conseil',
    kind: 'agency',
    name: { fr: 'Rabat Patrimoine Conseil', en: 'Rabat Patrimoine Conseil', ar: 'استشارة تراث الرباط' },
    tagline: {
      fr: 'Souissi, Hay Riad et résidences diplomatiques.',
      en: 'Souissi, Hay Riad and diplomatic residences.',
      ar: 'السويسي وحي الرياض والإقامات الدبلوماسية.'
    },
    bio: {
      fr: 'Maison rabatie pour villas de Souissi, appartements de standing à Hay Riad et dossiers MRE liés à un retour dans la capitale.',
      en: 'A Rabat house for Souissi villas, Hay Riad residences and MRE files tied to a return to the capital.',
      ar: 'دار رباطية لفلل السويسي وإقامات حي الرياض وملفات مغاربة العالم المرتبطة بالعودة إلى العاصمة.'
    },
    city: 'rabat',
    market: 'MA',
    areas: [
      { fr: 'Souissi', en: 'Souissi', ar: 'السويسي' },
      { fr: 'Hay Riad', en: 'Hay Riad', ar: 'حي الرياض' },
      { fr: 'Agdal', en: 'Agdal', ar: 'أكدال' }
    ],
    specialties: ['villas', 'penthouses', 'mre'],
    badges: ['verified', 'top_closer'],
    languages: ['fr', 'ar', 'en'],
    responseHours: 2,
    activeMandates: 16,
    avgClosingDays: 47,
    rating: 4.9,
    reviewCount: 52,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'enterprise',
    team: [
      { initials: 'FE', role: { fr: 'Direction', en: 'Principal', ar: 'الإدارة' } },
      { initials: 'AM', role: { fr: 'Résidentiel Souissi', en: 'Souissi residential', ar: 'سكني السويسي' } },
      { initials: 'NL', role: { fr: 'Dossiers MRE', en: 'MRE files', ar: 'ملفات مغاربة العالم' } }
    ],
    portfolio: [
      {
        title: { fr: 'Villa contemporaine — Souissi', en: 'Contemporary villa — Souissi', ar: 'فيلا معاصرة — السويسي' },
        area: { fr: 'Souissi', en: 'Souissi', ar: 'السويسي' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '780 m²',
        image: '/media/editorial/villa-white-pool.jpg'
      },
      {
        title: { fr: 'Penthouse terrasse — Hay Riad', en: 'Terrace penthouse — Hay Riad', ar: 'بنتهاوس بشرفة — حي الرياض' },
        area: { fr: 'Hay Riad', en: 'Hay Riad', ar: 'حي الرياض' },
        category: { fr: 'Penthouse', en: 'Penthouse', ar: 'بنتهاوس' },
        surface: '240 m²',
        image: '/media/editorial/interior-open-plan.jpg'
      }
    ],
    coverImage: '/media/editorial/villa-lumen.jpg',
    showcase: true
  },
  {
    slug: 'souissi-mre-bureau',
    kind: 'independent',
    name: { fr: 'Souissi MRE Bureau', en: 'Souissi MRE Bureau', ar: 'مكتب السويسي لمغاربة العالم' },
    tagline: {
      fr: 'Accompagnement des retours et investissements familiaux à Rabat.',
      en: 'Support for family returns and investments in Rabat.',
      ar: 'مواكبة العودة والاستثمار العائلي في الرباط.'
    },
    bio: {
      fr: 'Conseiller indépendant pour les familles qui préparent un retour : calendrier scolaire, financement transfrontalier et visites groupées.',
      en: 'Independent advisor for families preparing a return: school calendar, cross-border financing and grouped viewings.',
      ar: 'مستشار مستقل للعائلات التي تستعد للعودة: الرزنامة المدرسية والتمويل العابر للحدود والزيارات المجمّعة.'
    },
    city: 'rabat',
    market: 'MA',
    areas: [
      { fr: 'Souissi', en: 'Souissi', ar: 'السويسي' },
      { fr: 'Aviation', en: 'Aviation', ar: 'الطيران' },
      { fr: 'Hay Riad', en: 'Hay Riad', ar: 'حي الرياض' }
    ],
    specialties: ['mre', 'villas'],
    badges: ['verified'],
    languages: ['fr', 'ar', 'en'],
    responseHours: 3,
    activeMandates: 6,
    avgClosingDays: 55,
    rating: 4.7,
    reviewCount: 18,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'starter',
    team: [{ initials: 'RB', role: { fr: 'Conseiller MRE', en: 'MRE advisor', ar: 'مستشار مغاربة العالم' } }],
    portfolio: [
      {
        title: { fr: 'Villa familiale — Souissi', en: 'Family villa — Souissi', ar: 'فيلا عائلية — السويسي' },
        area: { fr: 'Souissi', en: 'Souissi', ar: 'السويسي' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '490 m²',
        image: '/media/editorial/villa-pool-modern.jpg'
      }
    ],
    coverImage: '/media/editorial/morocco-palmeraie.jpg',
    showcase: true
  },
  {
    slug: 'palmeraie-atelier',
    kind: 'agency',
    name: { fr: 'Palmeraie Atelier', en: 'Palmeraie Atelier', ar: 'ورشة النخيل' },
    tagline: {
      fr: 'Domaines, villas de loisir et riads d’auteur à Marrakech.',
      en: 'Estates, leisure villas and authored riads in Marrakech.',
      ar: 'ضياعات وفلل استجمام ورياضات موقّعة في مراكش.'
    },
    bio: {
      fr: 'Atelier de commercialisation pour la Palmeraie, l’Hivernage et les maisons de médina restaurées. Clientèle européenne et golfe, visites à la lumière du matin.',
      en: 'A marketing atelier for the Palmeraie, Hivernage and restored medina houses. European and Gulf clientele, morning-light viewings.',
      ar: 'ورشة تسويق للنخيل وإيفرنان ومنازل المدينة القديمة المرممة. زبائن أوروبيون وخليجيون وزيارات في ضوء الصباح.'
    },
    city: 'marrakech',
    market: 'MA',
    areas: [
      { fr: 'Palmeraie', en: 'Palmeraie', ar: 'النخيل' },
      { fr: 'Hivernage', en: 'Hivernage', ar: 'إيفرنان' },
      { fr: 'Médina', en: 'Medina', ar: 'المدينة القديمة' }
    ],
    specialties: ['villas', 'off_plan'],
    badges: ['verified', 'top_closer'],
    languages: ['fr', 'en', 'ar'],
    responseHours: 2,
    activeMandates: 21,
    avgClosingDays: 44,
    rating: 4.8,
    reviewCount: 73,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'enterprise',
    team: [
      { initials: 'PA', role: { fr: 'Direction artistique des mandats', en: 'Mandate direction', ar: 'إدارة التفويضات' } },
      { initials: 'IS', role: { fr: 'Clientèle internationale', en: 'International desk', ar: 'المكتب الدولي' } },
      { initials: 'OT', role: { fr: 'Riads & médina', en: 'Riads & medina', ar: 'الرياضات والمدينة' } }
    ],
    portfolio: [
      {
        title: { fr: 'Villas Amelkis Edge', en: 'Amelkis Edge Villas', ar: 'فلل أميلكيس إيدج' },
        area: { fr: 'Palmeraie', en: 'Palmeraie', ar: 'النخيل' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '420–580 m²',
        image: '/media/editorial/morocco-palmeraie.jpg',
        collectionSlug: 'amelkis-edge-palmeraie'
      },
      {
        title: { fr: 'Riad restauré — Médina', en: 'Restored riad — Medina', ar: 'رياض مرمم — المدينة القديمة' },
        area: { fr: 'Médina', en: 'Medina', ar: 'المدينة القديمة' },
        category: { fr: 'Riad', en: 'Riad', ar: 'رياض' },
        surface: '310 m²',
        image: '/media/editorial/morocco-riad.jpg'
      }
    ],
    coverImage: '/media/editorial/morocco-palmeraie.jpg',
    showcase: true
  },
  {
    slug: 'hivernage-independent-desk',
    kind: 'independent',
    name: { fr: 'Hivernage Independent Desk', en: 'Hivernage Independent Desk', ar: 'مكتب إيفرنان المستقل' },
    tagline: {
      fr: 'Penthouses et résidences de palace, un interlocuteur unique.',
      en: 'Penthouses and palace residences, one counterpart.',
      ar: 'بنتهاوس وإقامات القصور، محاور واحد.'
    },
    bio: {
      fr: 'Conseiller indépendant pour les derniers étages de l’Hivernage et les pieds-à-terre proches de la médina.',
      en: 'Independent advisor for Hivernage top floors and pied-à-terre near the medina.',
      ar: 'مستشار مستقل للطوابق الأخيرة في إيفرنان والمساكن القريبة من المدينة القديمة.'
    },
    city: 'marrakech',
    market: 'MA',
    areas: [
      { fr: 'Hivernage', en: 'Hivernage', ar: 'إيفرنان' },
      { fr: 'Guéliz', en: 'Gueliz', ar: 'جليز' }
    ],
    specialties: ['penthouses', 'mre'],
    badges: ['verified'],
    languages: ['fr', 'en'],
    responseHours: 4,
    activeMandates: 5,
    avgClosingDays: 49,
    rating: 4.6,
    reviewCount: 14,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'starter',
    team: [{ initials: 'HI', role: { fr: 'Conseiller indépendant', en: 'Independent advisor', ar: 'مستشار مستقل' } }],
    portfolio: [
      {
        title: { fr: 'Penthouse Hivernage', en: 'Hivernage penthouse', ar: 'بنتهاوس إيفرنان' },
        area: { fr: 'Hivernage', en: 'Hivernage', ar: 'إيفرنان' },
        category: { fr: 'Penthouse', en: 'Penthouse', ar: 'بنتهاوس' },
        surface: '186 m²',
        image: '/media/editorial/interior-pool-view.jpg'
      }
    ],
    coverImage: '/media/editorial/morocco-riad.jpg',
    showcase: true
  },
  {
    slug: 'detroit-malabata',
    kind: 'agency',
    name: { fr: 'Détroit Malabata', en: 'Détroit Malabata', ar: 'مضيق مالاباطا' },
    tagline: {
      fr: 'Villas et penthouses face au détroit de Gibraltar.',
      en: 'Villas and penthouses facing the Strait of Gibraltar.',
      ar: 'فلل وبنتهاوس في مواجهة مضيق جبل طارق.'
    },
    bio: {
      fr: 'Agence tangéroise pour Malabata, la baie et les villas panoramiques. Clientèle européenne de second home, dossiers bilingues FR/EN.',
      en: 'A Tangier agency for Malabata, the bay and panoramic villas. European second-home clientele, bilingual FR/EN files.',
      ar: 'وكالة طنجة لمالاباطا والخليج والفلل البانورامية. زبائن أوروبيون للمقر الثاني وملفات ثنائية الفرنسية والإنجليزية.'
    },
    city: 'tanger',
    market: 'MA',
    areas: [
      { fr: 'Malabata', en: 'Malabata', ar: 'مالاباطا' },
      { fr: 'Baie de Tanger', en: 'Tangier Bay', ar: 'خليج طنجة' },
      { fr: 'Cap Spartel', en: 'Cap Spartel', ar: 'رأس سبارطيل' }
    ],
    specialties: ['villas', 'penthouses', 'off_plan'],
    badges: ['verified', 'top_closer'],
    languages: ['fr', 'en', 'ar'],
    responseHours: 2,
    activeMandates: 12,
    avgClosingDays: 46,
    rating: 4.8,
    reviewCount: 37,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'pro',
    team: [
      { initials: 'TM', role: { fr: 'Direction', en: 'Principal', ar: 'الإدارة' } },
      { initials: 'EL', role: { fr: 'Front de mer', en: 'Seafront desk', ar: 'مكتب الواجهة البحرية' } }
    ],
    portfolio: [
      {
        title: { fr: 'Malabata Bay — Penthouse', en: 'Malabata Bay — Penthouse', ar: 'مالاباطا باي — بنتهاوس' },
        area: { fr: 'Malabata', en: 'Malabata', ar: 'مالاباطا' },
        category: { fr: 'Penthouse', en: 'Penthouse', ar: 'بنتهاوس' },
        surface: '270 m²',
        image: '/media/editorial/villa-pool-deck.jpg',
        collectionSlug: 'malabata-bay-penthouse'
      },
      {
        title: { fr: 'Villa belvédère — Cap Spartel', en: 'Belvedere villa — Cap Spartel', ar: 'فيلا مطلّة — رأس سبارطيل' },
        area: { fr: 'Cap Spartel', en: 'Cap Spartel', ar: 'رأس سبارطيل' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '410 m²',
        image: '/media/editorial/villa-black-day.jpg'
      }
    ],
    coverImage: '/media/editorial/villa-pool-deck.jpg',
    showcase: true
  },
  {
    slug: 'palm-signature-advisory',
    kind: 'agency',
    name: { fr: 'Palm Signature Advisory', en: 'Palm Signature Advisory', ar: 'استشارة نخلة التوقيع' },
    tagline: {
      fr: 'Fronds, penthouses et off-plan prime à Dubaï.',
      en: 'Fronds, penthouses and prime off-plan in Dubai.',
      ar: 'فروع النخلة والبنتهاوس والمشاريع الفاخرة على الخارطة في دبي.'
    },
    bio: {
      fr: 'Maison dubaïote pour Palm Jumeirah, Downtown et les lancements off-plan sélectionnés. Lecture DLD, plans de paiement et calendrier de livraison.',
      en: 'A Dubai house for Palm Jumeirah, Downtown and selected off-plan launches. DLD reading, payment plans and handover calendar.',
      ar: 'دار دبي لنخلة جميرا ووسط المدينة والإطلاقات المختارة على الخارطة. قراءة دائرة الأراضي وخطط الدفع وجدول التسليم.'
    },
    city: 'dubai',
    market: 'AE',
    areas: [
      { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخلة جميرا' },
      { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' },
      { fr: 'Business Bay', en: 'Business Bay', ar: 'الخليج التجاري' }
    ],
    specialties: ['penthouses', 'off_plan', 'villas'],
    badges: ['verified', 'top_closer'],
    languages: ['en', 'fr', 'ar'],
    responseHours: 1,
    activeMandates: 24,
    avgClosingDays: 33,
    rating: 4.9,
    reviewCount: 88,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'enterprise',
    team: [
      { initials: 'PS', role: { fr: 'Direction Palm', en: 'Palm principal', ar: 'إدارة النخلة' } },
      { initials: 'DK', role: { fr: 'Off-plan', en: 'Off-plan', ar: 'على الخارطة' } },
      { initials: 'MR', role: { fr: 'Clientèle Golfe & Europe', en: 'Gulf & Europe desk', ar: 'مكتب الخليج وأوروبا' } }
    ],
    portfolio: [
      {
        title: { fr: 'Palm Signature Frond', en: 'Palm Signature Frond', ar: 'فرع نخلة التوقيع' },
        area: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخلة جميرا' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '7 200 sq ft',
        image: '/media/editorial/dubai-palm.jpg',
        collectionSlug: 'palm-signature-frond'
      },
      {
        title: { fr: 'Burj Vista Sky', en: 'Burj Vista Sky', ar: 'برج فيستا سكاي' },
        area: { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' },
        category: { fr: 'Penthouse', en: 'Penthouse', ar: 'بنتهاوس' },
        surface: '2 140 sq ft',
        image: '/media/editorial/dubai-burj.jpg',
        collectionSlug: 'burj-vista-sky'
      },
      {
        title: { fr: 'Bay Canal Penthouse', en: 'Bay Canal Penthouse', ar: 'بنتهاوس قناة الخليج' },
        area: { fr: 'Business Bay', en: 'Business Bay', ar: 'الخليج التجاري' },
        category: { fr: 'Penthouse', en: 'Penthouse', ar: 'بنتهاوس' },
        surface: '3 050 sq ft',
        image: '/media/editorial/dubai-skyline.jpg',
        collectionSlug: 'bay-canal-penthouse'
      }
    ],
    coverImage: '/media/editorial/dubai-palm.jpg',
    showcase: true
  },
  {
    slug: 'hills-family-office',
    kind: 'agency',
    name: { fr: 'Hills Family Office', en: 'Hills Family Office', ar: 'مكتب هيلز العائلي' },
    tagline: {
      fr: 'Villas golf et résidences familiales à Dubai Hills.',
      en: 'Golf villas and family residences in Dubai Hills.',
      ar: 'فلل الغولف والإقامات العائلية في دبي هيلز.'
    },
    bio: {
      fr: 'Équipe dédiée aux familles qui s’installent à Dubai Hills : écoles, golf et villas livrées ou en cours.',
      en: 'A team for families settling in Dubai Hills: schools, golf, and villas ready or underway.',
      ar: 'فريق للعائلات التي تستقر في دبي هيلز: مدارس وغولف وفلل جاهزة أو قيد الإنجاز.'
    },
    city: 'dubai',
    market: 'AE',
    areas: [
      { fr: 'Dubai Hills Estate', en: 'Dubai Hills Estate', ar: 'دبي هيلز' },
      { fr: 'Mohammed Bin Rashid City', en: 'Mohammed Bin Rashid City', ar: 'مدينة محمد بن راشد' }
    ],
    specialties: ['villas', 'off_plan', 'mre'],
    badges: ['verified'],
    languages: ['en', 'ar', 'fr'],
    responseHours: 3,
    activeMandates: 11,
    avgClosingDays: 36,
    rating: 4.7,
    reviewCount: 33,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'pro',
    team: [
      { initials: 'HF', role: { fr: 'Family office', en: 'Family office', ar: 'المكتب العائلي' } },
      { initials: 'SK', role: { fr: 'Villas golf', en: 'Golf villas', ar: 'فلل الغولف' } }
    ],
    portfolio: [
      {
        title: { fr: 'Hills Golf Villas', en: 'Hills Golf Villas', ar: 'فلل هيلز غولف' },
        area: { fr: 'Dubai Hills', en: 'Dubai Hills', ar: 'دبي هيلز' },
        category: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
        surface: '4 800 sq ft',
        image: '/media/editorial/villa-forest.jpg',
        collectionSlug: 'hills-golf-villas'
      }
    ],
    coverImage: '/media/editorial/villa-forest.jpg',
    showcase: true
  },
  {
    slug: 'marina-close-studio',
    kind: 'independent',
    name: { fr: 'Marina Close Studio', en: 'Marina Close Studio', ar: 'استوديو إغلاق المرسى' },
    tagline: {
      fr: 'Conseiller indépendant Marina, JBR et Creek Harbour.',
      en: 'Independent advisor for Marina, JBR and Creek Harbour.',
      ar: 'مستشار مستقل للمرسى وJBR وخور دبي.'
    },
    bio: {
      fr: 'Pratique indépendante centrée sur les tours waterfront et les rendements locatifs. Un interlocuteur, des visites en fin de journée, un reporting hebdomadaire.',
      en: 'Independent practice focused on waterfront towers and rental yields. One counterpart, late-day viewings, weekly reporting.',
      ar: 'ممارسة مستقلة تركّز على أبراج الواجهة البحرية والعوائد الإيجارية. محاور واحد وزيارات آخر النهار وتقرير أسبوعي.'
    },
    city: 'dubai',
    market: 'AE',
    areas: [
      { fr: 'Dubai Marina', en: 'Dubai Marina', ar: 'مرسى دبي' },
      { fr: 'JBR', en: 'JBR', ar: 'جي بي آر' },
      { fr: 'Dubai Creek Harbour', en: 'Dubai Creek Harbour', ar: 'خور دبي' }
    ],
    specialties: ['penthouses', 'off_plan'],
    badges: ['verified', 'top_closer'],
    languages: ['en', 'ar'],
    responseHours: 1,
    activeMandates: 9,
    avgClosingDays: 29,
    rating: 4.9,
    reviewCount: 46,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'pro',
    team: [{ initials: 'MC', role: { fr: 'Conseiller indépendant', en: 'Independent advisor', ar: 'مستشار مستقل' } }],
    portfolio: [
      {
        title: { fr: 'Marina Quays West', en: 'Marina Quays West', ar: 'مارينا كيز ويست' },
        area: { fr: 'Dubai Marina', en: 'Dubai Marina', ar: 'مرسى دبي' },
        category: { fr: 'Appartement', en: 'Apartment', ar: 'شقة' },
        surface: '1 420 sq ft',
        image: '/media/editorial/dubai-skyline.jpg',
        collectionSlug: 'marina-quays-west'
      },
      {
        title: { fr: 'Creek Rise Peak', en: 'Creek Rise Peak', ar: 'قمة كريك رايز' },
        area: { fr: 'Creek Harbour', en: 'Creek Harbour', ar: 'خور دبي' },
        category: { fr: 'Off-plan', en: 'Off-plan', ar: 'على الخارطة' },
        surface: '980 sq ft',
        image: '/media/editorial/dubai-burj-arab.jpg',
        collectionSlug: 'creek-rise-peak'
      }
    ],
    coverImage: '/media/editorial/dubai-skyline.jpg',
    showcase: true
  },
  {
    slug: 'creek-offplan-house',
    kind: 'agency',
    name: { fr: 'Creek Off-Plan House', en: 'Creek Off-Plan House', ar: 'دار الخور للمشاريع على الخارطة' },
    tagline: {
      fr: 'Lancements off-plan à Creek Harbour et Business Bay.',
      en: 'Off-plan launches at Creek Harbour and Business Bay.',
      ar: 'إطلاقات على الخارطة في خور دبي والخليج التجاري.'
    },
    bio: {
      fr: 'Maison spécialisée dans les premières tranches off-plan : lecture des échéanciers, des vues promises et des clauses de retard.',
      en: 'A house specialised in first-release off-plan: payment schedules, promised views and delay clauses.',
      ar: 'دار متخصصة في الدفعات الأولى على الخارطة: قراءة جداول الدفع والإطلالات الموعودة وبنود التأخير.'
    },
    city: 'dubai',
    market: 'AE',
    areas: [
      { fr: 'Dubai Creek Harbour', en: 'Dubai Creek Harbour', ar: 'خور دبي' },
      { fr: 'Business Bay', en: 'Business Bay', ar: 'الخليج التجاري' },
      { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' }
    ],
    specialties: ['off_plan', 'penthouses'],
    badges: ['verified'],
    languages: ['en', 'fr', 'ar'],
    responseHours: 4,
    activeMandates: 19,
    avgClosingDays: 27,
    rating: 4.6,
    reviewCount: 25,
    licenseLabel: SHOWCASE_LICENSE,
    tier: 'pro',
    team: [
      { initials: 'CO', role: { fr: 'Direction off-plan', en: 'Off-plan principal', ar: 'إدارة المشاريع على الخارطة' } },
      { initials: 'VA', role: { fr: 'Analyse des plans', en: 'Plan analyst', ar: 'تحليل المخططات' } }
    ],
    portfolio: [
      {
        title: { fr: 'Palm Gateway Sky', en: 'Palm Gateway Sky', ar: 'بالم غيتواي سكاي' },
        area: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخلة جميرا' },
        category: { fr: 'Off-plan', en: 'Off-plan', ar: 'على الخارطة' },
        surface: '1 180 sq ft',
        image: '/media/editorial/dubai-palm.jpg',
        collectionSlug: 'palm-gateway-sky'
      }
    ],
    coverImage: '/media/editorial/dubai-burj.jpg',
    showcase: true
  }
];

export const SELLER_ZONES: SellerZone[] = [
  { slug: 'anfa', city: 'casablanca', market: 'MA', name: { fr: 'Casa Anfa', en: 'Casa Anfa', ar: 'أنفا' }, pricePerSqm: 24500, currency: 'MAD' },
  { slug: 'bouskoura', city: 'casablanca', market: 'MA', name: { fr: 'Bouskoura Golf', en: 'Bouskoura Golf', ar: 'بوسكورة جولف' }, pricePerSqm: 15800, currency: 'MAD' },
  { slug: 'dar-bouazza', city: 'casablanca', market: 'MA', name: { fr: 'Dar Bouazza', en: 'Dar Bouazza', ar: 'دار بوعزة' }, pricePerSqm: 17200, currency: 'MAD' },
  { slug: 'californie', city: 'casablanca', market: 'MA', name: { fr: 'Californie', en: 'Californie', ar: 'كاليفورنيا' }, pricePerSqm: 21000, currency: 'MAD' },
  { slug: 'souissi', city: 'rabat', market: 'MA', name: { fr: 'Souissi', en: 'Souissi', ar: 'السويسي' }, pricePerSqm: 27900, currency: 'MAD' },
  { slug: 'hay-riad', city: 'rabat', market: 'MA', name: { fr: 'Hay Riad', en: 'Hay Riad', ar: 'حي الرياض' }, pricePerSqm: 18600, currency: 'MAD' },
  { slug: 'agdal', city: 'rabat', market: 'MA', name: { fr: 'Agdal', en: 'Agdal', ar: 'أكدال' }, pricePerSqm: 16200, currency: 'MAD' },
  { slug: 'palmeraie', city: 'marrakech', market: 'MA', name: { fr: 'Palmeraie', en: 'Palmeraie', ar: 'النخيل' }, pricePerSqm: 27500, currency: 'MAD' },
  { slug: 'hivernage', city: 'marrakech', market: 'MA', name: { fr: 'Hivernage', en: 'Hivernage', ar: 'إيفرنان' }, pricePerSqm: 24000, currency: 'MAD' },
  { slug: 'medina-marrakech', city: 'marrakech', market: 'MA', name: { fr: 'Médina', en: 'Medina', ar: 'المدينة القديمة' }, pricePerSqm: 19800, currency: 'MAD' },
  { slug: 'malabata', city: 'tanger', market: 'MA', name: { fr: 'Malabata', en: 'Malabata', ar: 'مالاباطا' }, pricePerSqm: 18500, currency: 'MAD' },
  { slug: 'cap-spartel', city: 'tanger', market: 'MA', name: { fr: 'Cap Spartel', en: 'Cap Spartel', ar: 'رأس سبارطيل' }, pricePerSqm: 16800, currency: 'MAD' },
  { slug: 'palm-jumeirah', city: 'dubai', market: 'AE', name: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخلة جميرا' }, pricePerSqm: 55970, currency: 'AED' },
  { slug: 'downtown-dubai', city: 'dubai', market: 'AE', name: { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' }, pricePerSqm: 31750, currency: 'AED' },
  { slug: 'dubai-hills', city: 'dubai', market: 'AE', name: { fr: 'Dubai Hills', en: 'Dubai Hills', ar: 'دبي هيلز' }, pricePerSqm: 25620, currency: 'AED' },
  { slug: 'dubai-marina', city: 'dubai', market: 'AE', name: { fr: 'Dubai Marina', en: 'Dubai Marina', ar: 'مرسى دبي' }, pricePerSqm: 22070, currency: 'AED' },
  { slug: 'creek-harbour', city: 'dubai', market: 'AE', name: { fr: 'Creek Harbour', en: 'Creek Harbour', ar: 'خور دبي' }, pricePerSqm: 20240, currency: 'AED' },
  { slug: 'business-bay', city: 'dubai', market: 'AE', name: { fr: 'Business Bay', en: 'Business Bay', ar: 'الخليج التجاري' }, pricePerSqm: 23140, currency: 'AED' }
];

export type SellerPropertyType = 'villa' | 'apartment' | 'penthouse' | 'land' | 'riad';
export type SellerAmenity = 'pool' | 'garden' | 'view' | 'renovated';
export type SaleMode = 'three_offers' | 'off_market';

export interface SellerEstimateInput {
  type: SellerPropertyType;
  zoneSlug: string;
  surface: number;
  rooms: number;
  amenities: SellerAmenity[];
}

export interface SellerEstimate {
  low: number;
  high: number;
  mid: number;
  currency: 'MAD' | 'AED';
  zone: SellerZone;
}

const TYPE_FACTOR: Record<SellerPropertyType, number> = {
  villa: 1.08,
  apartment: 1,
  penthouse: 1.18,
  land: 0.62,
  riad: 1.04
};

const AMENITY_FACTOR: Record<SellerAmenity, number> = {
  pool: 1.06,
  garden: 1.04,
  view: 1.07,
  renovated: 1.05
};

export function asAgencyLocale(locale: string): AgencyLocale {
  if (locale === 'en' || locale === 'ar') return locale;
  return 'fr';
}

export function loc(locale: string, value: Localized): string {
  return value[asAgencyLocale(locale)];
}

export function cityLabel(city: AgencyCity, locale: string): string {
  const found = AGENCY_CITIES.find((c) => c.slug === city);
  return found ? loc(locale, found.label) : city;
}

export function getAgencyBySlug(slug: string): AgencyProfile | undefined {
  return agencies.find((a) => a.slug === slug);
}

export function agencyInitials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '');
  return letters.join('') || 'TV';
}

export function responseBucket(hours: number): ResponseFilter {
  if (hours <= 1) return 'under_1h';
  if (hours <= 4) return 'under_4h';
  return 'same_day';
}

export interface AgencyFilters {
  query: string;
  market: 'all' | AgencyMarket;
  city: 'all' | AgencyCity;
  specialty: 'all' | AgencySpecialty;
  badge: 'all' | AgencyBadge;
  language: 'all' | AgencyLanguage;
  response: 'all' | ResponseFilter;
  mandates: MandateFilter;
}

export const EMPTY_FILTERS: AgencyFilters = {
  query: '',
  market: 'all',
  city: 'all',
  specialty: 'all',
  badge: 'all',
  language: 'all',
  response: 'all',
  mandates: 'any'
};

export function filterAgencies(list: AgencyProfile[], filters: AgencyFilters, locale: string): AgencyProfile[] {
  const q = filters.query.trim().toLowerCase();
  return list.filter((agency) => {
    if (filters.market !== 'all' && agency.market !== filters.market) return false;
    if (filters.city !== 'all' && agency.city !== filters.city) return false;
    if (filters.specialty !== 'all' && !agency.specialties.includes(filters.specialty)) return false;
    if (filters.badge !== 'all' && !agency.badges.includes(filters.badge)) return false;
    if (filters.language !== 'all' && !agency.languages.includes(filters.language)) return false;
    if (filters.response !== 'all' && responseBucket(agency.responseHours) !== filters.response) return false;
    if (filters.mandates === '5' && agency.activeMandates < 5) return false;
    if (filters.mandates === '10' && agency.activeMandates < 10) return false;
    if (filters.mandates === '15' && agency.activeMandates < 15) return false;
    if (!q) return true;
    const hay = [
      loc(locale, agency.name),
      loc(locale, agency.tagline),
      cityLabel(agency.city, locale),
      ...agency.areas.map((a) => loc(locale, a)),
      ...agency.specialties.map((s) => loc(locale, SPECIALTY_LABELS[s]))
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function estimateSellerRange(input: SellerEstimateInput): SellerEstimate | null {
  const zone = SELLER_ZONES.find((z) => z.slug === input.zoneSlug);
  if (!zone || input.surface <= 0) return null;
  const amenity = input.amenities.reduce((acc, key) => acc * AMENITY_FACTOR[key], 1);
  const roomsFactor = input.rooms >= 6 ? 1.04 : input.rooms <= 2 ? 0.97 : 1;
  const mid = Math.round(zone.pricePerSqm * input.surface * TYPE_FACTOR[input.type] * amenity * roomsFactor);
  const spread = input.type === 'land' ? 0.16 : 0.11;
  return {
    low: Math.round(mid * (1 - spread)),
    high: Math.round(mid * (1 + spread)),
    mid,
    currency: zone.currency,
    zone
  };
}

export function formatMoney(value: number, currency: 'MAD' | 'AED', locale: string): string {
  const tag = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return new Intl.NumberFormat(tag, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(value);
}

export function zonesForCity(city: AgencyCity): SellerZone[] {
  return SELLER_ZONES.filter((z) => z.city === city);
}
