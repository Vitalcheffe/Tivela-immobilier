export const CONTACT_SUBJECTS = ['buy', 'sell', 'rent', 'partner', 'press'] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const CONTACT_ZONES = {
  ma: {
    fr: ['Casablanca', 'Bouskoura', 'Marrakech', 'Rabat', 'Tanger', 'Agadir'],
    en: ['Casablanca', 'Bouskoura', 'Marrakesh', 'Rabat', 'Tangier', 'Agadir'],
    ar: ['الدار البيضاء', 'بوسكورة', 'مراكش', 'الرباط', 'طنجة', 'أكادير']
  },
  ae: {
    fr: ['Dubaï', 'Abu Dhabi', 'Charjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujaïrah'],
    en: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'],
    ar: ['دبي', 'أبوظبي', 'الشارقة', 'عجمان', 'أم القيوين', 'رأس الخيمة', 'الفجيرة']
  }
} as const;

export function isContactSubject(value: string): value is ContactSubject {
  return (CONTACT_SUBJECTS as readonly string[]).includes(value);
}

export function contactInterest(subject: ContactSubject, message: string): string {
  const label = {
    buy: 'Acheter',
    sell: 'Vendre',
    rent: 'Louer',
    partner: 'Agence ou promoteur partenaire',
    press: 'Presse'
  }[subject];
  const detail = message.trim();
  return (detail ? `${label} — ${detail}` : label).slice(0, 600);
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Numéro WhatsApp au format international attendu par wa.me.
 * "06 84 44 06 82", "+212 6 84 44 06 82" et "00212684440682" donnent "212684440682".
 */
export function whatsappDigits(value: string): string {
  let digits = digitsOnly(value);
  if (digits.startsWith('00')) digits = digits.slice(2);
  // Format national marocain (10 chiffres commençant par 0) et émirati (9 chiffres commençant par 5).
  if (/^0\d{9}$/.test(digits)) digits = `212${digits.slice(1)}`;
  else if (/^5\d{8}$/.test(digits)) digits = `971${digits}`;
  return digits;
}
