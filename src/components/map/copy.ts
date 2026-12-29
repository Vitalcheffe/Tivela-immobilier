import type { AssetKind, CarteLocale, LiquidityTier, MarketFilter, PriceUnit, SortKey } from './zones';

export interface CarteCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  disclaimer: string;
  explorerEyebrow: string;
  explorerTitle: string;
  explorerLead: string;
  market: string;
  asset: string;
  sort: string;
  unit: string;
  allMarkets: string;
  morocco: string;
  dubai: string;
  allAssets: string;
  villa: string;
  apartment: string;
  land: string;
  sortPrice: string;
  sortYield: string;
  sortYoy: string;
  moroccoPlate: string;
  dubaiPlate: string;
  atlantic: string;
  gulf: string;
  inspectHint: string;
  median: string;
  range: string;
  yoy: string;
  gross: string;
  net: string;
  liquidity: string;
  liquidityA: string;
  liquidityB: string;
  liquidityC: string;
  estimate: string;
  browse: string;
  compareA: string;
  compareB: string;
  close: string;
  zonesCount: string;
  heatLow: string;
  heatHigh: string;
  comparatorEyebrow: string;
  comparatorTitle: string;
  comparatorLead: string;
  zoneA: string;
  zoneB: string;
  budget: string;
  budgetHint: string;
  surface: string;
  fees: string;
  feesMa: string;
  feesAe: string;
  purchase: string;
  grossIncome: string;
  netYield: string;
  projection: string;
  capital5y: string;
  rent5y: string;
  total5y: string;
  taxTitle: string;
  taxMa: string;
  taxAe: string;
  share: string;
  whatsapp: string;
  copyLink: string;
  copied: string;
  moreSurface: string;
  higherYield: string;
  lowerFees: string;
  methodTitle: string;
  methodBody: string;
  sources: string;
}

export const COPY: Record<CarteLocale, CarteCopy> = {
  fr: {
    metaTitle: 'Carte des prix Maroc ↔ Dubaï — Tivela Immobilier',
    metaDescription:
      'Explorez le prix médian au m², le rendement net et les frais d’acquisition à Casablanca, Rabat, Marrakech, Tanger et Dubaï. Comparez deux zones et partagez le résultat.',
    eyebrow: 'Intelligence marché',
    title: 'Le prix au m², du Maroc à Dubaï.',
    subtitle:
      'Un explorateur architectural des quartiers prime. Médiane, fourchette P25–P75, rendement net et liquidité — puis une comparaison d’investissement en un geste.',
    disclaimer: 'Chiffres indicatifs, non contractuels. Ils ne constituent ni une expertise ni une offre.',
    explorerEyebrow: 'Explorateur',
    explorerTitle: 'Carte des zones',
    explorerLead: 'Survolez ou touchez une zone. La fiche s’ouvre avec le prix, le rendement et les accès catalogue.',
    market: 'Marché',
    asset: 'Bien',
    sort: 'Trier',
    unit: 'Unité',
    allMarkets: 'Tous',
    morocco: 'Maroc',
    dubai: 'Dubaï',
    allAssets: 'Tous',
    villa: 'Villa',
    apartment: 'Appartement',
    land: 'Terrain',
    sortPrice: 'Prix/m²',
    sortYield: 'Rendement net',
    sortYoy: 'Tendance YoY',
    moroccoPlate: 'Plateau Maroc',
    dubaiPlate: 'Plateau Dubaï',
    atlantic: 'Atlantique',
    gulf: 'Golfe',
    inspectHint: 'Sélectionnez une zone sur la carte ou dans la liste.',
    median: 'Prix médian',
    range: 'Fourchette P25–P75',
    yoy: 'Tendance YoY',
    gross: 'Rendement brut',
    net: 'Rendement net',
    liquidity: 'Liquidité',
    liquidityA: 'A · très liquide',
    liquidityB: 'B · liquide',
    liquidityC: 'C · sélectif',
    estimate: 'Estimer un bien',
    browse: 'Voir la collection',
    compareA: 'Comparer en A',
    compareB: 'Comparer en B',
    close: 'Fermer',
    zonesCount: 'zones',
    heatLow: 'Bas',
    heatHigh: 'Haut',
    comparatorEyebrow: 'Comparateur',
    comparatorTitle: 'Deux zones. Un budget. Le verdict.',
    comparatorLead:
      'Surface acquérable, frais d’entrée, loyer net et projection à 5 ans. Le lien encode les zones et le budget — prêt pour WhatsApp.',
    zoneA: 'Zone A',
    zoneB: 'Zone B',
    budget: 'Budget total, frais inclus',
    budgetHint: 'Curseur de 1 500 000 à 30 000 000 MAD, converti dans l’unité choisie.',
    surface: 'Surface acquérable',
    fees: 'Frais d’acquisition',
    feesMa: 'Maroc 6,6 % — enregistrement 4 %, conservation 1,5 %, notaire ~1,1 %.',
    feesAe: 'Dubaï 4,5 % — DLD 4 % + trustee.',
    purchase: 'Prix d’acquisition',
    grossIncome: 'Loyer brut annuel',
    netYield: 'Rendement net',
    projection: 'Projection 5 ans',
    capital5y: 'Valeur estimée',
    rent5y: 'Loyers nets cumulés',
    total5y: 'Capital + loyers',
    taxTitle: 'Fiscalité et rapatriement',
    taxMa:
      'Maroc : les loyers relèvent de l’IR. Pour un MRE, le rapatriement du produit de cession passe par l’Office des Changes et suppose de documenter l’origine des devises à l’achat.',
    taxAe:
      'Dubaï : pas d’impôt sur le revenu locatif des personnes physiques. Le rapatriement des fonds est en principe libre, sous réserve des règles bancaires applicables.',
    share: 'Partager cette comparaison',
    whatsapp: 'WhatsApp',
    copyLink: 'Copier le lien',
    copied: 'Lien copié',
    moreSurface: 'Plus de m²',
    higherYield: 'Meilleur rendement net',
    lowerFees: 'Frais plus bas',
    methodTitle: 'Méthode',
    methodBody:
      'Médianes Tivela, structurées autour des référentiels publics BAM–ANCFCC IPAI (Maroc) et DLD / Dubai Pulse (Dubaï). Le budget est une enveloppe tout compris : le prix d’acquisition = budget / (1 + taux de frais). La surface = prix / médiane au m². La projection capitalise la tendance YoY sur cinq ans et additionne cinq années de loyer net, hors vacance exceptionnelle et hors plus-value fiscale.',
    sources: 'Sources indicatives · IPAI · DLD · Dubai Pulse · barèmes d’usage marché'
  },
  en: {
    metaTitle: 'Morocco ↔ Dubai price map — Tivela Immobilier',
    metaDescription:
      'Explore median price per m², net yield and acquisition fees in Casablanca, Rabat, Marrakesh, Tangier and Dubai. Compare two zones and share the result.',
    eyebrow: 'Market intelligence',
    title: 'Price per m², from Morocco to Dubai.',
    subtitle:
      'An architectural explorer of prime districts. Median, P25–P75 range, net yield and liquidity — then a one-gesture investment comparison.',
    disclaimer: 'Indicative figures, not contractual. They are neither a valuation nor an offer.',
    explorerEyebrow: 'Explorer',
    explorerTitle: 'Zone map',
    explorerLead: 'Hover or tap a zone. The inspector opens with price, yield and catalogue links.',
    market: 'Market',
    asset: 'Asset',
    sort: 'Sort',
    unit: 'Unit',
    allMarkets: 'All',
    morocco: 'Morocco',
    dubai: 'Dubai',
    allAssets: 'All',
    villa: 'Villa',
    apartment: 'Apartment',
    land: 'Land',
    sortPrice: 'Price/m²',
    sortYield: 'Net yield',
    sortYoy: 'YoY trend',
    moroccoPlate: 'Morocco plate',
    dubaiPlate: 'Dubai plate',
    atlantic: 'Atlantic',
    gulf: 'Gulf',
    inspectHint: 'Select a zone on the map or in the list.',
    median: 'Median price',
    range: 'P25–P75 range',
    yoy: 'YoY trend',
    gross: 'Gross yield',
    net: 'Net yield',
    liquidity: 'Liquidity',
    liquidityA: 'A · highly liquid',
    liquidityB: 'B · liquid',
    liquidityC: 'C · selective',
    estimate: 'Estimate a property',
    browse: 'Browse the collection',
    compareA: 'Compare as A',
    compareB: 'Compare as B',
    close: 'Close',
    zonesCount: 'zones',
    heatLow: 'Low',
    heatHigh: 'High',
    comparatorEyebrow: 'Comparator',
    comparatorTitle: 'Two zones. One budget. The verdict.',
    comparatorLead:
      'Acquirable surface, entry fees, net rent and a 5-year projection. The link encodes zones and budget — ready for WhatsApp.',
    zoneA: 'Zone A',
    zoneB: 'Zone B',
    budget: 'Total budget, fees included',
    budgetHint: 'Slider from 1,500,000 to 30,000,000 MAD, converted into the selected unit.',
    surface: 'Acquirable surface',
    fees: 'Acquisition fees',
    feesMa: 'Morocco 6.6% — registration 4%, land registry 1.5%, notary ~1.1%.',
    feesAe: 'Dubai 4.5% — DLD 4% + trustee.',
    purchase: 'Purchase price',
    grossIncome: 'Annual gross rent',
    netYield: 'Net yield',
    projection: '5-year projection',
    capital5y: 'Estimated value',
    rent5y: 'Cumulative net rent',
    total5y: 'Capital + rent',
    taxTitle: 'Tax and repatriation',
    taxMa:
      'Morocco: rental income falls under personal income tax. For an MRE, repatriating sale proceeds goes through the Office des Changes and requires documenting the currency origin at purchase.',
    taxAe:
      'Dubai: no personal income tax on rental income. Repatriation is generally free, subject to applicable banking rules.',
    share: 'Share this comparison',
    whatsapp: 'WhatsApp',
    copyLink: 'Copy link',
    copied: 'Link copied',
    moreSurface: 'More m²',
    higherYield: 'Higher net yield',
    lowerFees: 'Lower fees',
    methodTitle: 'Method',
    methodBody:
      'Tivela medians, structured around public BAM–ANCFCC IPAI (Morocco) and DLD / Dubai Pulse (Dubai) references. Budget is an all-in envelope: purchase price = budget / (1 + fee rate). Surface = price / median per m². The projection compounds the YoY trend over five years and adds five years of net rent, excluding exceptional vacancy and capital-gains tax.',
    sources: 'Indicative sources · IPAI · DLD · Dubai Pulse · market-standard fee schedules'
  },
  ar: {
    metaTitle: 'خريطة الأسعار المغرب ↔ دبي — تيڤيلا العقارية',
    metaDescription:
      'استكشف متوسط سعر المتر المربع والعائد الصافي ورسوم الاقتناء في الدار البيضاء والرباط ومراكش وطنجة ودبي. قارن منطقتين وشارك النتيجة.',
    eyebrow: 'ذكاء السوق',
    title: 'سعر المتر، من المغرب إلى دبي.',
    subtitle:
      'مستكشف معماري للأحياء الفاخرة. الوسيط، نطاق الربع الأول إلى الثالث، العائد الصافي والسيولة — ثم مقارنة استثمارية بإيماءة واحدة.',
    disclaimer: 'أرقام إرشادية وغير تعاقدية. ليست تقييماً ولا عرضاً.',
    explorerEyebrow: 'المستكشف',
    explorerTitle: 'خريطة المناطق',
    explorerLead: 'مرّر أو المس منطقة. تُفتح البطاقة بالسعر والعائد وروابط الكتالوج.',
    market: 'السوق',
    asset: 'العقار',
    sort: 'ترتيب',
    unit: 'الوحدة',
    allMarkets: 'الكل',
    morocco: 'المغرب',
    dubai: 'دبي',
    allAssets: 'الكل',
    villa: 'فيلا',
    apartment: 'شقة',
    land: 'أرض',
    sortPrice: 'السعر/م²',
    sortYield: 'العائد الصافي',
    sortYoy: 'اتجاه سنوي',
    moroccoPlate: 'لوحة المغرب',
    dubaiPlate: 'لوحة دبي',
    atlantic: 'الأطلسي',
    gulf: 'الخليج',
    inspectHint: 'اختر منطقة على الخريطة أو من القائمة.',
    median: 'السعر الوسيط',
    range: 'نطاق P25–P75',
    yoy: 'الاتجاه السنوي',
    gross: 'العائد الإجمالي',
    net: 'العائد الصافي',
    liquidity: 'السيولة',
    liquidityA: 'A · سيولة عالية',
    liquidityB: 'B · سائل',
    liquidityC: 'C · انتقائي',
    estimate: 'تقدير عقار',
    browse: 'تصفح المجموعة',
    compareA: 'قارن في أ',
    compareB: 'قارن في ب',
    close: 'إغلاق',
    zonesCount: 'مناطق',
    heatLow: 'أدنى',
    heatHigh: 'أعلى',
    comparatorEyebrow: 'المقارن',
    comparatorTitle: 'منطقتان. ميزانية واحدة. الحكم.',
    comparatorLead:
      'المساحة الممكنة، رسوم الدخول، الإيجار الصافي وتوقع 5 سنوات. الرابط يرمّز المناطق والميزانية — جاهز لواتساب.',
    zoneA: 'المنطقة أ',
    zoneB: 'المنطقة ب',
    budget: 'الميزانية الإجمالية شاملة الرسوم',
    budgetHint: 'منزلق من 1 500 000 إلى 30 000 000 درهم، محوّل إلى الوحدة المختارة.',
    surface: 'المساحة الممكن اقتناؤها',
    fees: 'رسوم الاقتناء',
    feesMa: 'المغرب 6.6٪ — تسجيل 4٪، محافظة عقارية 1.5٪، موثق حوالي 1.1٪.',
    feesAe: 'دبي 4.5٪ — دائرة الأراضي 4٪ + أمين التسجيل.',
    purchase: 'سعر الاقتناء',
    grossIncome: 'الإيجار الإجمالي السنوي',
    netYield: 'العائد الصافي',
    projection: 'توقع 5 سنوات',
    capital5y: 'القيمة المقدرة',
    rent5y: 'الإيجارات الصافية المتراكمة',
    total5y: 'رأس المال + الإيجار',
    taxTitle: 'الضريبة وإعادة الأموال',
    taxMa:
      'المغرب: الإيجارات تخضع لضريبة الدخل. بالنسبة لمغاربة العالم، إعادة محصول البيع تمر عبر مكتب الصرف وتتطلب توثيق أصل العملات عند الشراء.',
    taxAe:
      'دبي: لا ضريبة دخل على الإيجار للأشخاص الطبيعيين. إعادة الأموال حرة مبدئياً وفق القواعد المصرفية المعمول بها.',
    share: 'شارك هذه المقارنة',
    whatsapp: 'واتساب',
    copyLink: 'نسخ الرابط',
    copied: 'تم نسخ الرابط',
    moreSurface: 'مساحة أكبر',
    higherYield: 'عائد صافٍ أعلى',
    lowerFees: 'رسوم أقل',
    methodTitle: 'المنهج',
    methodBody:
      'متوسطات تيڤيلا، مبنية على مراجع BAM–ANCFCC IPAI (المغرب) وDLD / Dubai Pulse (دبي). الميزانية ظرف شامل: سعر الاقتناء = الميزانية / (1 + نسبة الرسوم). المساحة = السعر / الوسيط للمتر. التوقع يراكم الاتجاه السنوي على خمس سنوات ويضيف خمس سنوات من الإيجار الصافي، دون شغور استثنائي ودون ضريبة فائض القيمة.',
    sources: 'مصادر إرشادية · IPAI · DLD · Dubai Pulse · جداول الرسوم السوقية'
  }
};

export function marketLabel(copy: CarteCopy, market: MarketFilter): string {
  if (market === 'MA') return copy.morocco;
  if (market === 'AE') return copy.dubai;
  return copy.allMarkets;
}

export function assetLabel(copy: CarteCopy, asset: AssetKind | 'all'): string {
  if (asset === 'villa') return copy.villa;
  if (asset === 'appartement') return copy.apartment;
  if (asset === 'terrain') return copy.land;
  return copy.allAssets;
}

export function sortLabel(copy: CarteCopy, sort: SortKey): string {
  if (sort === 'yield') return copy.sortYield;
  if (sort === 'yoy') return copy.sortYoy;
  return copy.sortPrice;
}

export function liquidityLabel(copy: CarteCopy, tier: LiquidityTier): string {
  if (tier === 'A') return copy.liquidityA;
  if (tier === 'B') return copy.liquidityB;
  return copy.liquidityC;
}

export function unitLabel(unit: PriceUnit): string {
  return unit;
}
