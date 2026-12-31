/**
 * Barèmes publiés. Sources officielles citées ; rien n’est inventé.
 * DGI Maroc : https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Impots-sur-le-revenu
 * Taxe d’habitation : https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Taxe-d_habitation
 * TSC : https://portail.tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Taxe-de-services-communaux
 * Dubaï housing fee : https://u.ae/en/information-and-services/moving-to-the-uae/leasing-a-property-in-the-uae
 */

export const TAX_SOURCES = {
  moroccoIr:
    'DGI, impôt sur le revenu : profits fonciers 20 % avec minimum 3 % du prix de cession ; revenus fonciers au barème progressif, option libératoire 20 %. https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Impots-sur-le-revenu',
  moroccoHabitation:
    'DGI, taxe d’habitation (loi 47-06) : barème sur la valeur locative, abattement 75 % habitation principale, y compris le logement MRE conservé au Maroc. https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Taxe-d_habitation',
  moroccoTsc:
    'DGI, taxe de services communaux : 10,50 % de la valeur locative en périmètre urbain. https://portail.tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Taxe-de-services-communaux',
  dubaiHousing:
    'Portail u.ae : à Dubaï, housing fee 5 % du loyer annuel, collecté via DEWA. https://u.ae/en/information-and-services/moving-to-the-uae/leasing-a-property-in-the-uae',
  goldenVisa:
    'ICP, Golden Residency : un ou plusieurs biens aux EAU d’une valeur totale d’au moins 2 000 000 AED. https://icp.gov.ae/en/services/uae-residency-system-guide/uae-golden-residency/'
} as const;

const TAX_SOURCES_EN = {
  moroccoIr:
    'DGI, income tax: property gains 20 % with a minimum of 3 % of the sale price; rental income at the progressive scale, or a flat 20 % option. https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Impots-sur-le-revenu',
  moroccoHabitation:
    'DGI, housing tax (law 47-06): scale on the rental value, 75 % relief for the main home, including a home kept in Morocco by an MRE. https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Taxe-d_habitation',
  dubaiHousing:
    'u.ae portal: in Dubai, a 5 % housing fee on the annual rent, collected through DEWA. https://u.ae/en/information-and-services/moving-to-the-uae/leasing-a-property-in-the-uae'
} as const;

const TAX_SOURCES_AR = {
  moroccoIr:
    'المديرية العامة للضرائب، ضريبة الدخل: أرباح عقارية 20 % بحد أدنى 3 % من سعر البيع؛ دخول كراء حسب السلم التصاعدي أو بسعر ثابت 20 %. https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Impots-sur-le-revenu',
  moroccoHabitation:
    'المديرية العامة للضرائب، ضريبة السكنى (القانون 47-06): سلم على القيمة الكرائية، تخفيض 75 % للسكنى الرئيسية بما فيها مسكن يحتفظ به المغربي المقيم بالخارج. https://tax.gov.ma/wps/portal/DGI/Vos-impots-procedures/Taxe-d_habitation',
  dubaiHousing:
    'بوابة u.ae: في دبي رسوم سكنى 5 % من الكراء السنوي تُحصَّل عبر ديوا. https://u.ae/en/information-and-services/moving-to-the-uae/leasing-a-property-in-the-uae'
} as const;

export function taxSources(locale: 'fr' | 'en' | 'ar') {
  if (locale === 'en') return TAX_SOURCES_EN;
  if (locale === 'ar') return TAX_SOURCES_AR;
  return TAX_SOURCES;
}

/** Barème IR DGI en vigueur (tranches publiées sur tax.gov.ma). */
export function moroccoProgressiveIr(taxable: number): number {
  const income = Math.max(0, taxable);
  const brackets: { upTo: number; rate: number }[] = [
    { upTo: 40_000, rate: 0 },
    { upTo: 60_000, rate: 0.1 },
    { upTo: 80_000, rate: 0.2 },
    { upTo: 100_000, rate: 0.3 },
    { upTo: 180_000, rate: 0.34 },
    { upTo: Number.POSITIVE_INFINITY, rate: 0.37 }
  ];
  let remaining = income;
  let previous = 0;
  let tax = 0;
  for (const bracket of brackets) {
    const span = Math.min(remaining, bracket.upTo - previous);
    if (span <= 0) break;
    tax += span * bracket.rate;
    remaining -= span;
    previous = bracket.upTo;
    if (remaining <= 0) break;
  }
  return tax;
}

export function moroccoRentalTax(grossAnnualRent: number, regime: 'bareme' | 'liberatoire'): number {
  const gross = Math.max(0, grossAnnualRent);
  if (regime === 'liberatoire') return gross * 0.2;
  return moroccoProgressiveIr(gross);
}

export function moroccoHabitationTax(rentalValueAnnual: number, primaryResidence: boolean, tanger: boolean): number {
  let base = Math.max(0, rentalValueAnnual);
  if (primaryResidence) base *= 0.25;
  let tax = 0;
  if (base <= 5_000) tax = 0;
  else if (base <= 20_000) tax = base * 0.1 - 500;
  else if (base <= 40_000) tax = base * 0.2 - 2_500;
  else tax = base * 0.3 - 6_500;
  tax = Math.max(0, tax);
  if (tanger) tax *= 0.5;
  return tax;
}

export function moroccoCommunalServicesTax(rentalValueAnnual: number, urban = true): number {
  return Math.max(0, rentalValueAnnual) * (urban ? 0.105 : 0.065);
}

export function moroccoTpi(input: {
  salePrice: number;
  acquisitionCost: number;
  primaryResidenceExempt: boolean;
}): { profit: number; tax: number; minimum: number; exempt: boolean } {
  const sale = Math.max(0, input.salePrice);
  const profit = sale - Math.max(0, input.acquisitionCost);
  const minimum = sale * 0.03;
  if (input.primaryResidenceExempt) {
    const excess = Math.max(0, sale - 4_000_000);
    return { profit, tax: excess * 0.03, minimum: excess * 0.03, exempt: true };
  }
  const onProfit = Math.max(0, profit) * 0.2;
  return { profit, tax: Math.max(onProfit, minimum), minimum, exempt: false };
}

export function dubaiHousingFee(annualRent: number): number {
  return Math.max(0, annualRent) * 0.05;
}

/** Personne physique : pas d’impôt sur le revenu locatif publié aux EAU. Société : hors périmètre de ce calculateur. */
export function dubaiIndividualRentalTax(): number {
  return 0;
}
