/**
 * Helpers de locale partagés par l'annuaire d'agences — sans aucune donnée
 * de démonstration. Les profils proviennent exclusivement de Supabase
 * (`agencies` is_demo=false, verified=true) via `getAgencies()`.
 */

export type AgencyLocale = 'fr' | 'en' | 'ar';
export type Localized = Record<AgencyLocale, string>;

export function asAgencyLocale(locale: string): AgencyLocale {
  if (locale === 'en' || locale === 'ar') return locale;
  return 'fr';
}

export function loc(locale: AgencyLocale, value: Localized): string {
  return value[locale];
}

export function agencyInitials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '');
  return letters.join('') || 'TV';
}

export function intlTagOf(locale: AgencyLocale): string {
  return locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
}

/** Étiquette pays lisible depuis le code pays en base ('MA' | 'AE' | autre). */
export function countryLabel(country: string, locale: AgencyLocale): string {
  if (locale === 'en') return country === 'AE' ? 'United Arab Emirates' : country === 'MA' ? 'Morocco' : country;
  if (locale === 'ar') return country === 'AE' ? 'الإمارات العربية المتحدة' : country === 'MA' ? 'المغرب' : country;
  return country === 'AE' ? 'Émirats Arabes Unis' : country === 'MA' ? 'Maroc' : country;
}

/** Palier d'abonnement affiché tel quel (champ réel `plan_tier`). */
export function planTierLabel(tier: string | null): string {
  if (!tier) return '';
  return tier.charAt(0).toUpperCase() + tier.slice(1).toLowerCase();
}
