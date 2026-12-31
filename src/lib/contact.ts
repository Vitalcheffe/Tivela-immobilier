export const CONTACT_SUBJECTS = ['buy', 'sell', 'rent', 'partner', 'press'] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const CONTACT_ZONES = {
  ma: {
    fr: ['Casablanca', 'Bouskoura', 'Marrakech', 'Rabat', 'Tanger', 'Agadir'],
    en: ['Casablanca', 'Bouskoura', 'Marrakesh', 'Rabat', 'Tangier', 'Agadir'],
    ar: ['الدار البيضاء', 'بوسكورة', 'مراكش', 'الرباط', 'طنجة', 'أكادير']
  },
  ae: {
    fr: ['Dubaï'],
    en: ['Dubai'],
    ar: ['دبي']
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
