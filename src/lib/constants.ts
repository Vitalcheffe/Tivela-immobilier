import type { CurrencyCode, PropertyCategory, PropertyStatus } from './types';
import { whatsappDigits } from './contact';

/* Coordonnées publiques de contact : priorité aux variables d'environnement,
   valeurs de l'exploitant en dernier recours. */
const WHATSAPP_PHONE = whatsappDigits(process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '');
const CONTACT_PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE || (WHATSAPP_PHONE ? `+${WHATSAPP_PHONE}` : '');
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'amine@tivela.ma';

export const SITE = {
  name: 'Tivela Immobilier',
  shortName: 'Tivela',
  tagline: {
    fr: 'Marché immobilier Maroc ↔ Émirats Arabes Unis.',
    en: 'Property market Morocco ↔ United Arab Emirates.',
    ar: 'سوق عقاري المغرب ↔ الإمارات العربية المتحدة.'
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma',
  contactEmail: CONTACT_EMAIL,
  contactPhone: CONTACT_PHONE,
  /** Numéro WhatsApp au format international (chiffres seuls), prêt pour wa.me. */
  whatsappPhone: WHATSAPP_PHONE
};

export const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: 'MAD', label: 'MAD' },
  { code: 'AED', label: 'AED' },
  { code: 'EUR', label: 'EUR' },
  { code: 'USD', label: 'USD' }
];

export const CITIES = [
  { slug: 'casablanca', country: 'MA' as const, fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  { slug: 'marrakech', country: 'MA' as const, fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
  { slug: 'rabat', country: 'MA' as const, fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
  { slug: 'tanger', country: 'MA' as const, fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
  { slug: 'agadir', country: 'MA' as const, fr: 'Agadir', en: 'Agadir', ar: 'أكادير' },
  { slug: 'dubai', country: 'AE' as const, fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
  { slug: 'abu-dhabi', country: 'AE' as const, fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
  { slug: 'ras-al-khaimah', country: 'AE' as const, fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
  { slug: 'sharjah', country: 'AE' as const, fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' },
  { slug: 'ajman', country: 'AE' as const, fr: 'Ajman', en: 'Ajman', ar: 'عجمان' },
  { slug: 'umm-al-quwain', country: 'AE' as const, fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين' },
  { slug: 'fujairah', country: 'AE' as const, fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة' }
];

export const CATEGORY_LABELS: Record<PropertyCategory, { fr: string; en: string; ar: string }> = {
  off_plan: { fr: 'Off-Plan', en: 'Off-Plan', ar: 'قيد الإنشاء' },
  villa: { fr: 'Villa', en: 'Villa', ar: 'فيلا' },
  penthouse: { fr: 'Penthouse', en: 'Penthouse', ar: 'بنتهاوس' },
  terrain: { fr: 'Terrain prime', en: 'Prime land', ar: 'أرض فاخرة' }
};

export const STATUS_LABELS: Record<PropertyStatus, { fr: string; en: string; ar: string }> = {
  off_plan: { fr: 'Off-plan', en: 'Off-plan', ar: 'على الخارطة' },
  under_construction: { fr: 'En construction', en: 'Under construction', ar: 'قيد البناء' },
  ready: { fr: 'Livré', en: 'Ready', ar: 'جاهز للتسليم' },
  exception: { fr: 'Bien d’exception', en: 'Exceptional asset', ar: 'عقار استثنائي' }
};

// Taux de change de secours (pivot USD, indicatifs fin 2025 — actualisés en live par /api/rates)
export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.86,
  MAD: 9.7,
  AED: 3.6725
};

// Hypothèses de financement indicatives par devise (taux annuel)
export const FINANCE_RATES: Record<CurrencyCode, number> = {
  MAD: 0.047,
  AED: 0.0425,
  EUR: 0.036,
  USD: 0.062
};

export function cityLabel(slug: string, locale: 'fr' | 'en' | 'ar'): string {
  const c = CITIES.find((x) => x.slug === slug);
  return c ? c[locale] : slug;
}
