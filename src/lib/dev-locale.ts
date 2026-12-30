export type DevLocale = 'fr' | 'en' | 'ar';
export type PaymentPlanId = '60/40' | '70/30' | '80/20' | '1pct_monthly';
export type PriceBand = 'all' | 'under_5m' | '5_10m' | 'over_10m';

export function asDevLocale(locale: string): DevLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}
