import { SITE } from '@/lib/constants';

export type OffMarketLocale = 'fr' | 'en' | 'ar';

export type OffMarketCurrency = 'MAD' | 'AED' | 'EUR';

export type HubFilter = 'all' | 'MA' | 'AE';

export type TicketFilter = 'all' | 'core' | 'prime' | 'trophy';

export type BudgetTier = 'core' | 'prime' | 'trophy';

export function asOffMarketLocale(locale: string): OffMarketLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function intlTag(locale: OffMarketLocale): string {
  if (locale === 'ar') return 'ar-MA-u-nu-latn';
  if (locale === 'en') return 'en-GB';
  return 'fr-MA';
}

export function whatsappHref(text: string): string {
  const phone = SITE.whatsappPhone;
  const q = encodeURIComponent(text);
  return phone ? `https://wa.me/${phone}?text=${q}` : `https://wa.me/?text=${q}`;
}
