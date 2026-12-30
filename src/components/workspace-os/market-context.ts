/**
 * Sourced market context for workspaces.
 * Morocco asking medians: observed Mubawab residential listings, 13–27 Dec 2026.
 * These are asking prices, not transactions. Single-source bias is disclosed.
 * UAE rows reuse the repo's published zone aggregates and stay labelled indicative
 * where the brief says so. Missing emirates stay empty — never invented.
 */

export interface CityMedian {
  id: string;
  market: 'MA' | 'AE';
  name: { fr: string; en: string; ar: string };
  medianPerSqm: number | null;
  currency: 'MAD' | 'AED';
  sample: number | null;
  source: string;
  asOf: string;
  kind: 'asking' | 'indicative' | 'missing';
}

export const MARKET_CONTEXT_META = {
  moroccoSource: 'Annonces résidentielles observées (Mubawab) — prix demandés, pas des transactions',
  moroccoWindow: '13–27 décembre 2026',
  moroccoBias: 'Source unique : le biais Mubawab est déclaré. Une médiane de ville masque des écarts de quartier.',
  uaeNote: 'Médianes de zone du référentiel Tivela. Dubaï attribué DLD T3 2026 ; autres émirats indicatifs. Ajman, Umm Al Quwain et Fujairah : couverture prix absente.'
} as const;

export const MOROCCO_CITY_MEDIANS: CityMedian[] = [
  { id: 'casablanca', market: 'MA', name: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' }, medianPerSqm: 19046, currency: 'MAD', sample: 760, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' },
  { id: 'rabat', market: 'MA', name: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' }, medianPerSqm: 20000, currency: 'MAD', sample: 526, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' },
  { id: 'marrakech', market: 'MA', name: { fr: 'Marrakech', en: 'Marrakech', ar: 'مراكش' }, medianPerSqm: 16250, currency: 'MAD', sample: 625, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' },
  { id: 'tanger', market: 'MA', name: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' }, medianPerSqm: 15443, currency: 'MAD', sample: 136, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' },
  { id: 'agadir', market: 'MA', name: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' }, medianPerSqm: 15700, currency: 'MAD', sample: 107, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' },
  { id: 'bouskoura', market: 'MA', name: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' }, medianPerSqm: 14864, currency: 'MAD', sample: 120, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' },
  { id: 'fes', market: 'MA', name: { fr: 'Fès', en: 'Fes', ar: 'فاس' }, medianPerSqm: 7143, currency: 'MAD', sample: 145, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' },
  { id: 'oujda', market: 'MA', name: { fr: 'Oujda', en: 'Oujda', ar: 'وجدة' }, medianPerSqm: 6991, currency: 'MAD', sample: 91, source: MARKET_CONTEXT_META.moroccoSource, asOf: MARKET_CONTEXT_META.moroccoWindow, kind: 'asking' }
];

export const UAE_EMIRATES: { id: string; name: { fr: string; en: string; ar: string }; covered: boolean }[] = [
  { id: 'abu-dhabi', name: { fr: 'Abou Dabi', en: 'Abu Dhabi', ar: 'أبوظبي' }, covered: true },
  { id: 'dubai', name: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' }, covered: true },
  { id: 'sharjah', name: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' }, covered: true },
  { id: 'ajman', name: { fr: 'Ajman', en: 'Ajman', ar: 'عجمان' }, covered: false },
  { id: 'umm-al-quwain', name: { fr: 'Oumm al Qaïwaïn', en: 'Umm Al Quwain', ar: 'أم القيوين' }, covered: false },
  { id: 'ras-al-khaimah', name: { fr: 'Ras el Khaïmah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' }, covered: true },
  { id: 'fujairah', name: { fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة' }, covered: false }
];

export const UAE_ZONE_MEDIANS: CityMedian[] = [
  { id: 'palm-jumeirah', market: 'AE', name: { fr: 'Palm Jumeirah', en: 'Palm Jumeirah', ar: 'نخلة جميرا' }, medianPerSqm: 31517, currency: 'AED', sample: 228, source: 'DLD T3 2026, converti AED/ft² × 10,7639 — indicatif', asOf: 'T3 2026', kind: 'indicative' },
  { id: 'downtown-dubai', market: 'AE', name: { fr: 'Downtown Dubai', en: 'Downtown Dubai', ar: 'وسط مدينة دبي' }, medianPerSqm: 29192, currency: 'AED', sample: 524, source: 'DLD T3 2026, converti — indicatif', asOf: 'T3 2026', kind: 'indicative' },
  { id: 'dubai-marina', market: 'AE', name: { fr: 'Dubai Marina', en: 'Dubai Marina', ar: 'مرسى دبي' }, medianPerSqm: 22303, currency: 'AED', sample: 550, source: 'DLD T3 2026, converti — indicatif', asOf: 'T3 2026', kind: 'indicative' },
  { id: 'jvc', market: 'AE', name: { fr: 'JVC', en: 'JVC', ar: 'قرية جميرا الدائرية' }, medianPerSqm: 12917, currency: 'AED', sample: 2468, source: 'DLD T3 2026, converti — indicatif', asOf: 'T3 2026', kind: 'indicative' },
  { id: 'saadiyat', market: 'AE', name: { fr: 'Saadiyat, Abou Dabi', en: 'Saadiyat, Abu Dhabi', ar: 'السعديات، أبوظبي' }, medianPerSqm: 37946, currency: 'AED', sample: 1861, source: 'Référentiel Tivela — indicatif', asOf: '2026', kind: 'indicative' },
  { id: 'al-reem', market: 'AE', name: { fr: 'Al Reem, Abou Dabi', en: 'Al Reem, Abu Dhabi', ar: 'الريم، أبوظبي' }, medianPerSqm: 18652, currency: 'AED', sample: 6199, source: 'Référentiel Tivela — indicatif', asOf: '2026', kind: 'indicative' },
  { id: 'al-marjan', market: 'AE', name: { fr: 'Al Marjan, RAK', en: 'Al Marjan, RAK', ar: 'المرجان، رأس الخيمة' }, medianPerSqm: 28550, currency: 'AED', sample: 214, source: 'Référentiel Tivela — indicatif', asOf: '2026', kind: 'indicative' },
  { id: 'aljada', market: 'AE', name: { fr: 'Aljada, Charjah', en: 'Aljada, Sharjah', ar: 'الجادة، الشارقة' }, medianPerSqm: 12020, currency: 'AED', sample: 168, source: 'Référentiel Tivela — indicatif', asOf: '2026', kind: 'indicative' }
];

export const IPAI_Q3_2026 = {
  source: 'BAM / ANCFCC — indice IPAI, pas un prix absolu au m²',
  asOf: 'T3 2026',
  nationalQoq: 0.1,
  nationalYoy: -0.2,
  volumeQoq: -10.6,
  casablancaVolumeQoq: -14.2,
  rabatVolumeQoq: -18.2,
  marrakechVolumeQoq: -26.8
} as const;

export function areaForBudget(budget: number, medianPerSqm: number | null): number | null {
  if (!medianPerSqm || medianPerSqm <= 0 || budget <= 0) return null;
  return Math.round(budget / medianPerSqm);
}

export const MOROCCO_FEE_LINES = [
  { id: 'registration', label: { fr: 'Enregistrement', en: 'Registration', ar: 'التسجيل' }, rate: 0.04 },
  { id: 'land', label: { fr: 'Conservation foncière', en: 'Land registry', ar: 'المحافظة العقارية' }, rate: 0.015 },
  { id: 'notary', label: { fr: 'Notaire (ordre de grandeur)', en: 'Notary (order of magnitude)', ar: 'الموثق (تقدير)' }, rate: 0.011 },
  { id: 'agency', label: { fr: 'Agence HT (milieu de fourchette)', en: 'Agency excl. tax (mid range)', ar: 'الوكالة دون ضريبة' }, rate: 0.035 }
] as const;

export const DUBAI_BUYER_FEE_LINES = [
  { id: 'dld', label: { fr: 'DLD acheteur (Dubaï uniquement)', en: 'DLD buyer (Dubai only)', ar: 'دائرة الأراضي للمشتري — دبي فقط' }, rate: 0.02 }
] as const;
