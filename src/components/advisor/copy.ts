import type { AdvisorLocale } from './types';

export const UI_COPY = {
  fr: {
    pill: 'Conseiller Tivela',
    title: 'Conseiller Tivela',
    subtitle: 'Marché Maroc ↔ Émirats arabes unis, 24/7',
    close: 'Fermer',
    placeholder: 'Quartier, surface, budget…',
    send: 'Envoyer',
    greeting: 'Bonjour. Je chiffre un quartier, j’estime un bien, ou je compare le Maroc et les Émirats à partir des médianes publiées.',
    chips: [
      'Estimer mon bien à Bouskoura / Anfa',
      'Comparer rendement Casa vs Dubaï',
      'Trouver une villa / penthouse off-market',
      'Inscrire mon agence sur Tivela'
    ],
    leadTitle: 'Dossier privé',
    leadHint: 'Nom et WhatsApp ou email — un conseiller reprend le brief.',
    name: 'Nom',
    contact: 'WhatsApp ou email',
    unlock: 'Ouvrir le dossier',
    whatsapp: 'Continuer sur WhatsApp',
    error: 'Le conseiller est momentanément indisponible.'
  },
  en: {
    pill: 'Tivela Advisor',
    title: 'Tivela Advisor',
    subtitle: 'Morocco ↔ United Arab Emirates market, 24/7',
    close: 'Close',
    placeholder: 'District, surface, budget…',
    send: 'Send',
    greeting: 'Hello. I can price a district, value a home, or compare Morocco and the UAE from published medians.',
    chips: [
      'Value my home in Bouskoura / Anfa',
      'Compare Casa vs Dubai yield',
      'Find an off-market villa / penthouse',
      'List my agency on Tivela'
    ],
    leadTitle: 'Private file',
    leadHint: 'Name and WhatsApp or email — an advisor will take the brief.',
    name: 'Name',
    contact: 'WhatsApp or email',
    unlock: 'Open the file',
    whatsapp: 'Continue on WhatsApp',
    error: 'The advisor is temporarily unavailable.'
  },
  ar: {
    pill: 'مستشار Tivela',
    title: 'مستشار Tivela',
    subtitle: 'سوق المغرب ↔ الإمارات العربية المتحدة، على مدار الساعة',
    close: 'إغلاق',
    placeholder: 'الحي، المساحة، الميزانية…',
    send: 'إرسال',
    greeting: 'مرحباً. أسعّر حياً، أو أقدّر عقاراً، أو أقارن المغرب والإمارات وفق الوسطاء المنشورة.',
    chips: [
      'تقييم عقاري في بوسكورة / أنفا',
      'مقارنة عائد الدار البيضاء ودبي',
      'إيجاد فيلا / بنتهاوس خارج السوق',
      'تسجيل وكالتي على Tivela'
    ],
    leadTitle: 'ملف خاص',
    leadHint: 'الاسم وواتساب أو البريد — يتولى مستشار الموجز.',
    name: 'الاسم',
    contact: 'واتساب أو البريد',
    unlock: 'فتح الملف',
    whatsapp: 'المتابعة عبر واتساب',
    error: 'المستشار غير متاح مؤقتاً.'
  }
} as const;

export function uiCopy(locale: string) {
  if (locale === 'en' || locale === 'ar') return UI_COPY[locale];
  return UI_COPY.fr;
}

export function asAdvisorLocale(locale: string): AdvisorLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}
