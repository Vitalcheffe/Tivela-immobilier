export type DashLocale = 'fr' | 'en' | 'ar';

export function asDashLocale(locale: string): DashLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export function intlTag(locale: DashLocale): string {
  if (locale === 'ar') return 'ar-MA-u-nu-latn';
  if (locale === 'en') return 'en-GB';
  return 'fr-MA';
}

export function formatMoney(amount: number, currency: string, locale: DashLocale): string {
  return `${new Intl.NumberFormat(intlTag(locale), { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
}

export function formatCompact(amount: number, currency: string, locale: DashLocale): string {
  const formatted = new Intl.NumberFormat(intlTag(locale), {
    notation: Math.abs(amount) >= 1_000_000 ? 'compact' : 'standard',
    maximumFractionDigits: Math.abs(amount) >= 1_000_000 ? 1 : 0
  }).format(amount);
  return `${formatted} ${currency}`;
}

export function formatPct(value: number, locale: DashLocale, digits = 1): string {
  return `${new Intl.NumberFormat(intlTag(locale), {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value)} %`;
}

export function whatsappHref(text: string): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '').replace(/\D/g, '');
  const q = encodeURIComponent(text);
  return phone ? `https://wa.me/${phone}?text=${q}` : `https://wa.me/?text=${q}`;
}
