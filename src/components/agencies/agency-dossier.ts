import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { SITE } from '@/lib/constants';

export function agencyWhatsAppHref(locale: AgencyLocale, agencyName: string): string {
  const phone = SITE.whatsappPhone;
  const text =
    locale === 'ar'
      ? `مرحباً، أرغب في عهد تفويض بيع إلى ${agencyName} عبر تيڤيلا.`
      : locale === 'en'
        ? `Hello, I would like to entrust a seller mandate to ${agencyName} via Tivela.`
        : `Bonjour, je souhaite confier un mandat à ${agencyName} via Tivela.`;
  const query = encodeURIComponent(text);
  return phone ? `https://wa.me/${phone}?text=${query}` : `https://wa.me/?text=${query}`;
}
