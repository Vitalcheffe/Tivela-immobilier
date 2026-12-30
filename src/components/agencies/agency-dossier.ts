import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { countryLabel } from '@/components/agencies/agency-locale';
import type { PublicAgency } from '@/lib/types';

/**
 * Dossier d'agence — helpers d'affichage. Aucune métrique fabriquée :
 * pas de note, pas d'avis, pas de mandats déclarés, pas de SLA inventé.
 * Le profil n'expose que les champs réels de la table `agencies` et le
 * positionnement éditorial « ce que Tivela déploie ».
 */

export const CORRIDOR_TERRITORIES = {
  morocco: [
    { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
    { fr: 'Bouskoura', en: 'Bouskoura', ar: 'بوسكورة' },
    { fr: 'Anfa', en: 'Anfa', ar: 'أنفا' },
    { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
    { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' }
  ],
  uae: [
    { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
    { fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    { fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
    { fr: 'Sharjah', en: 'Sharjah', ar: 'الشارقة' }
  ]
} as const;

export function agencyWhatsAppHref(locale: AgencyLocale, agencyName: string): string {
  const phone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '').replace(/\D/g, '');
  const text =
    locale === 'ar'
      ? `مرحباً، أرغب في عهد تفويض بيع إلى ${agencyName} عبر تيڤيلا.`
      : locale === 'en'
        ? `Hello, I would like to entrust a seller mandate to ${agencyName} via Tivela.`
        : `Bonjour, je souhaite confier un mandat à ${agencyName} via Tivela.`;
  const query = encodeURIComponent(text);
  return phone ? `https://wa.me/${phone}?text=${query}` : `https://wa.me/?text=${query}`;
}

export function agencyProfileTitle(locale: AgencyLocale, agency: PublicAgency): string {
  if (locale === 'en') return `${agency.name} — verified agency dossier, ${agency.city} | Tivela`;
  if (locale === 'ar') return `${agency.name} — ملف وكالة موثّقة، ${agency.city} | تيڤيلا`;
  return `${agency.name} — dossier d’agence vérifiée, ${agency.city} | Tivela`;
}

export function agencyProfileDescription(locale: AgencyLocale, agency: PublicAgency): string {
  const country = countryLabel(agency.country, locale);
  const licence = agency.license_number
    ? locale === 'en'
      ? ` Licence ${agency.license_number}.`
      : locale === 'ar'
        ? ` رخصة ${agency.license_number}.`
        : ` Licence ${agency.license_number}.`
    : '';
  const raw =
    locale === 'en'
      ? `${agency.name}, verified agency in ${agency.city}, ${country}.${licence} Morocco ↔ UAE corridor via Tivela.`
      : locale === 'ar'
        ? `${agency.name}، وكالة موثّقة في ${agency.city}، ${country}.${licence} ممر المغرب ↔ الإمارات عبر تيڤيلا.`
        : `${agency.name}, agence vérifiée à ${agency.city}, ${country}.${licence} Corridor Maroc ↔ Émirats via Tivela.`;
  if (raw.length <= 160) return raw;
  return `${raw.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}
