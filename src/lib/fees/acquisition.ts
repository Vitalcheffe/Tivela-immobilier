/**
 * Acquisition rates used as editable defaults.
 * Official figures are cited; anything not verified stays editable and is not treated as a published tariff.
 */

export const FEE_SOURCES = {
  moroccoRegistration:
    'CGI Maroc, art. 133: 4 % pour l’acquisition de locaux construits; 5 % pour un terrain nu. https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Droits-d_enregistrement',
  moroccoLandRegistry:
    'ANCFCC, décret n° 2-16-375: droit d’inscription d’une vente 1,5 % du prix + 100 MAD par propriété, minimum 500 MAD. https://www.ancfcc.gov.ma',
  dubaiTransfer:
    'Dubai Land Department, Executive Council Resolution No. 30 of 2013: sale registration 4 % of the sale value, listed as 2 % buyer + 2 % seller. Title deed AED 250. https://dubailand.gov.ae/en/eservices/property-sale-registration',
  abuDhabiTransfer:
    'DARI / Department of Municipalities and Transport: real estate registration fees 2 % of the contract value. https://services.dari.ae/consumer-services/registration-of-sale-and-purchase-of-land-and-real-estate/'
} as const;

export type EmirateId =
  | 'dubai'
  | 'abu-dhabi'
  | 'sharjah'
  | 'ajman'
  | 'umm-al-quwain'
  | 'ras-al-khaimah'
  | 'fujairah';

export const EMIRATES: { id: EmirateId; fr: string; en: string; ar: string }[] = [
  { id: 'dubai', fr: 'Dubaï', en: 'Dubai', ar: 'دبي' },
  { id: 'abu-dhabi', fr: 'Abu Dhabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
  { id: 'sharjah', fr: 'Charjah', en: 'Sharjah', ar: 'الشارقة' },
  { id: 'ajman', fr: 'Ajman', en: 'Ajman', ar: 'عجمان' },
  { id: 'umm-al-quwain', fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين' },
  { id: 'ras-al-khaimah', fr: 'Ras Al Khaimah', en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
  { id: 'fujairah', fr: 'Fujairah', en: 'Fujairah', ar: 'الفجيرة' }
];

/** Published default only when a source above states the rate. Otherwise null: the user enters it. */
export function publishedTransferRate(emirate: EmirateId): number | null {
  if (emirate === 'dubai') return 4;
  if (emirate === 'abu-dhabi') return 2;
  return null;
}
