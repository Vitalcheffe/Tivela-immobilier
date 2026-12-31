export type AppLocale = 'fr' | 'en' | 'ar';

export const PLACE_LABELS: Record<string, Record<AppLocale, string>> = {
  casablanca: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  bouskoura: { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
  mohammedia: { fr: 'Mohammedia', en: 'Mohammedia', ar: 'المحمدية' },
  marrakech: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
  rabat: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
  tanger: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
  agadir: { fr: 'Agadir', en: 'Agadir', ar: 'أكادير' },
  'el-jadida': { fr: 'El Jadida', en: 'El Jadida', ar: 'الجديدة' },
  fes: { fr: 'Fès', en: 'Fes', ar: 'فاس' },
  kenitra: { fr: 'Kénitra', en: 'Kenitra', ar: 'القنيطرة' },
  meknes: { fr: 'Meknès', en: 'Meknes', ar: 'مكناس' },
  oujda: { fr: 'Oujda', en: 'Oujda', ar: 'وجدة' },
  dubai: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
  'abu-dhabi': { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
  sharjah: { fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' },
  ajman: { fr: 'Ajman', en: 'Ajman', ar: 'عجمان' },
  'umm-al-quwain': { fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين' },
  'ras-al-khaimah': { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
  fujairah: { fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة' }
};

export const TYPE_LABELS = {
  appartement: { fr: 'Appartement', en: 'Apartment', ar: 'شقة' },
  villa: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
  terrain: { fr: 'Terrain', en: 'Land', ar: 'أرض' },
  'off-plan': { fr: 'Off-plan', en: 'Off-plan', ar: 'على الخارطة' }
} as const;

export const UAE_EMIRATE_SLUGS = [
  'dubai',
  'abu-dhabi',
  'sharjah',
  'ajman',
  'umm-al-quwain',
  'ras-al-khaimah',
  'fujairah'
] as const;

export type UaeEmirateSlug = (typeof UAE_EMIRATE_SLUGS)[number];

export function asAppLocale(locale: string): AppLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function placeLabel(slug: string, locale: string): string {
  const loc = asAppLocale(locale);
  return PLACE_LABELS[slug]?.[loc] ?? slug;
}

export function typeLabel(type: keyof typeof TYPE_LABELS, locale: string): string {
  return TYPE_LABELS[type][asAppLocale(locale)];
}

export function isUaeEmirate(slug: string): slug is UaeEmirateSlug {
  return (UAE_EMIRATE_SLUGS as readonly string[]).includes(slug);
}

export function placeCountry(slug: string): 'MA' | 'AE' {
  return isUaeEmirate(slug) ? 'AE' : 'MA';
}
