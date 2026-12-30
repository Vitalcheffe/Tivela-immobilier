export type DashLocale = 'fr' | 'en' | 'ar';

export function asDashLocale(locale: string): DashLocale {
  if (locale === 'en' || locale === 'ar') return locale;
  return 'fr';
}

export function loc3(locale: string, text: { fr: string; en: string; ar: string }): string {
  return text[asDashLocale(locale)];
}
