import type { AssetKind, CarteLocale, HubId, LiquidityTier, MarketFilter, PriceUnit, SortKey } from './zones';

export interface CarteCopy {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  titleBefore: string;
  titleAccent: string;
  titleAfter: string;
  title: string;
  subtitle: string;
  disclaimer: string;
  explorerEyebrow: string;
  explorerTitle: string;
  explorerLead: string;
  hubMorocco: string;
  hubUae: string;
  hubCompare: string;
  corridor: string;
  market: string;
  asset: string;
  sort: string;
  unit: string;
  allMarkets: string;
  morocco: string;
  dubai: string;
  uae: string;
  allAssets: string;
  villa: string;
  apartment: string;
  land: string;
  sortPrice: string;
  sortYield: string;
  sortYoy: string;
  moroccoPlate: string;
  dubaiPlate: string;
  uaePlate: string;
  atlantic: string;
  gulf: string;
  mediterranean: string;
  inspectHint: string;
  median: string;
  range: string;
  layerPlan: string;
  layerSatellite: string;
  mapLoading: string;
  simulate: string;
  rentalTaxAe: string;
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
  feesDubai: string;
  feesAbuDhabi: string;
  feesRak: string;
  feesSharjah: string;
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
  presets: string;
  cityFilter: string;
  emirateFilter: string;
  cardsTitle: string;
  openCompare: string;
}

export const COPY: Record<CarteLocale, CarteCopy> = {
  fr: {
    metaTitle: 'Deux marchés d’exception · Maroc & Émirats Arabes Unis — Tivela',
    metaDescription:
      'Explorateur régional Maroc ↔ Émirats Arabes Unis : prix médian au m², rendement net et frais d’acquisition à Casablanca, Rabat, Marrakech, Tanger, Agadir, Dubaï, Abu Dhabi, Ras Al Khaimah et Charjah.',
    eyebrow: 'Deux Marchés d’Exception · Maroc & Émirats Arabes Unis',
    titleBefore: 'Deux hubs,',
    titleAccent: 'un corridor',
    titleAfter: 'd’exception.',
    title: 'Deux hubs, un corridor d’exception.',
    subtitle:
      'Cartes géographiques réelles du Maroc et des Émirats Arabes Unis. Médiane, rendement net, frais d’émirat et comparateur synchronisé — sans carte du monde.',
    disclaimer: 'Chiffres indicatifs, non contractuels. Ils ne constituent ni une expertise ni une offre.',
    explorerEyebrow: 'Explorateur régional',
    explorerTitle: 'Hubs Maroc & EAU',
    explorerLead: 'Basculez de hub, touchez une zone : la fiche, les cartes et le comparateur restent synchronisés.',
    hubMorocco: 'Maroc',
    hubUae: 'Émirats Arabes Unis',
    hubCompare: 'Comparateur Maroc ↔ EAU',
    corridor: 'Corridor Casablanca ↔ Abu Dhabi · Dubaï · Ras Al Khaimah',
    market: 'Marché',
    asset: 'Bien',
    sort: 'Trier',
    unit: 'Unité',
    allMarkets: 'Tous',
    morocco: 'Maroc',
    dubai: 'Dubaï',
    uae: 'Émirats Arabes Unis',
    allAssets: 'Tous',
    villa: 'Villa',
    apartment: 'Appartement',
    land: 'Terrain',
    sortPrice: 'Prix/m²',
    sortYield: 'Rendement net',
    sortYoy: 'Tendance YoY',
    moroccoPlate: 'Carte Maroc',
    dubaiPlate: 'Carte Dubaï',
    uaePlate: 'Carte Émirats Arabes Unis',
    atlantic: 'Atlantique',
    gulf: 'Golfe',
    mediterranean: 'Méditerranée',
    inspectHint: 'Sélectionnez une zone sur la carte ou dans la liste.',
    median: 'Prix médian',
    range: 'Fourchette P10–P90',
    layerPlan: 'Plan',
    layerSatellite: 'Satellite',
    mapLoading: 'Chargement de la carte géographique…',
    simulate: 'Ouvrir le simulateur',
    rentalTaxAe: '0 % d’impôt sur le revenu locatif des personnes physiques aux EAU.',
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
    comparatorEyebrow: 'Comparateur Maroc ↔ EAU',
    comparatorTitle: 'Rendement net, frais et fiscalité.',
    comparatorLead:
      'Surface acquérable, frais d’entrée par juridiction, loyer net et projection à 5 ans. Maroc 6,6 % · Dubaï DLD 4 % · Abu Dhabi ADM 2 % · 0 % d’impôt sur le revenu locatif aux EAU.',
    zoneA: 'Zone A',
    zoneB: 'Zone B',
    budget: 'Budget total, frais inclus',
    budgetHint: 'Curseur de 1 500 000 à 30 000 000 MAD, converti dans l’unité choisie.',
    surface: 'Surface acquérable',
    fees: 'Frais d’acquisition',
    feesMa: 'Maroc 6,6 % — enregistrement 4 %, conservation 1,5 %, notaire ~1,1 %.',
    feesAe: 'EAU — frais d’enregistrement selon l’émirat, hors commission d’agence.',
    feesDubai: 'Dubaï 4 % — DLD, usage marché : l’acquéreur porte souvent les 4 %.',
    feesAbuDhabi: 'Abu Dhabi 2 % — enregistrement ADM / ADREC, hypothèse acheteur.',
    feesRak: 'Ras Al Khaimah 2 % — droit d’enregistrement acheteur, hors titre.',
    feesSharjah: 'Charjah 2 % — droit acheteur, hors 1 % vendeur et titre.',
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
      'Émirats Arabes Unis : 0 % d’impôt sur le revenu locatif des personnes physiques, quel que soit l’émirat. Le rapatriement est en principe libre, sous réserve des règles bancaires. Les frais d’entrée restent ceux de l’émirat (DLD 4 %, ADM 2 %, RAK 2 %, Charjah 2 %).',
    share: 'Partager cette comparaison',
    whatsapp: 'WhatsApp',
    copyLink: 'Copier le lien',
    copied: 'Lien copié',
    moreSurface: 'Plus de m²',
    higherYield: 'Meilleur rendement net',
    lowerFees: 'Frais plus bas',
    methodTitle: 'Méthode',
    methodBody:
      'Médianes Tivela, structurées autour des référentiels publics BAM–ANCFCC IPAI (Maroc), DLD / Dubai Pulse, ADREC (Abu Dhabi) et indices d’annonce pour Ras Al Khaimah et Charjah. Le budget est une enveloppe tout compris : prix d’acquisition = budget / (1 + taux de frais de la juridiction). Surface = prix / médiane au m². Projection : tendance YoY capitalisée sur cinq ans + cinq années de loyer net, hors vacance exceptionnelle et hors plus-value fiscale.',
    sources: 'Sources indicatives · IPAI · DLD · ADREC · Bayut asking · barèmes d’usage marché',
    presets: 'Paires signatures',
    cityFilter: 'Ville',
    emirateFilter: 'Émirat',
    cardsTitle: 'Zones du hub',
    openCompare: 'Ouvrir le comparateur'
  },
  en: {
    metaTitle: 'Two exceptional markets · Morocco & United Arab Emirates — Tivela',
    metaDescription:
      'Regional explorer Morocco ↔ United Arab Emirates: median price per m², net yield and acquisition fees in Casablanca, Rabat, Marrakesh, Tangier, Agadir, Dubai, Abu Dhabi, Ras Al Khaimah and Sharjah.',
    eyebrow: 'Two Exceptional Markets · Morocco & United Arab Emirates',
    titleBefore: 'Two hubs,',
    titleAccent: 'one corridor',
    titleAfter: 'of exception.',
    title: 'Two hubs, one corridor of exception.',
    subtitle:
      'Real geographic maps of Morocco and the United Arab Emirates. Median, net yield, emirate fees and a synchronized comparator — no world map.',
    disclaimer: 'Indicative figures, not contractual. They are neither a valuation nor an offer.',
    explorerEyebrow: 'Regional explorer',
    explorerTitle: 'Morocco & UAE hubs',
    explorerLead: 'Switch hubs, tap a zone: the inspector, cards and comparator stay in sync.',
    hubMorocco: 'Morocco',
    hubUae: 'United Arab Emirates',
    hubCompare: 'Morocco ↔ UAE comparator',
    corridor: 'Corridor Casablanca ↔ Abu Dhabi · Dubai · Ras Al Khaimah',
    market: 'Market',
    asset: 'Asset',
    sort: 'Sort',
    unit: 'Unit',
    allMarkets: 'All',
    morocco: 'Morocco',
    dubai: 'Dubai',
    uae: 'United Arab Emirates',
    allAssets: 'All',
    villa: 'Villa',
    apartment: 'Apartment',
    land: 'Land',
    sortPrice: 'Price/m²',
    sortYield: 'Net yield',
    sortYoy: 'YoY trend',
    moroccoPlate: 'Morocco map',
    dubaiPlate: 'Dubai map',
    uaePlate: 'United Arab Emirates map',
    atlantic: 'Atlantic',
    gulf: 'Gulf',
    mediterranean: 'Mediterranean',
    inspectHint: 'Select a zone on the map or in the list.',
    median: 'Median price',
    range: 'P10–P90 range',
    layerPlan: 'Plan',
    layerSatellite: 'Satellite',
    mapLoading: 'Loading the geographic map…',
    simulate: 'Open the simulator',
    rentalTaxAe: '0% UAE personal rental-income tax.',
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
    comparatorEyebrow: 'Morocco ↔ UAE comparator',
    comparatorTitle: 'Net yield, fees and tax.',
    comparatorLead:
      'Acquirable surface, entry fees by jurisdiction, net rent and a 5-year projection. Morocco 6.6% · Dubai DLD 4% · Abu Dhabi ADM 2% · 0% UAE personal rental-income tax.',
    zoneA: 'Zone A',
    zoneB: 'Zone B',
    budget: 'Total budget, fees included',
    budgetHint: 'Slider from 1,500,000 to 30,000,000 MAD, converted into the selected unit.',
    surface: 'Acquirable surface',
    fees: 'Acquisition fees',
    feesMa: 'Morocco 6.6% — registration 4%, land registry 1.5%, notary ~1.1%.',
    feesAe: 'UAE — registration fees by emirate, excluding agency commission.',
    feesDubai: 'Dubai 4% — DLD; market practice often places the full 4% on the buyer.',
    feesAbuDhabi: 'Abu Dhabi 2% — ADM / ADREC registration, buyer assumption.',
    feesRak: 'Ras Al Khaimah 2% — buyer registration fee, excluding title deed.',
    feesSharjah: 'Sharjah 2% — buyer fee, excluding the 1% seller fee and title deed.',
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
      'United Arab Emirates: 0% personal income tax on rental income in every emirate. Repatriation is generally free, subject to banking rules. Entry fees remain those of the emirate (DLD 4%, ADM 2%, RAK 2%, Sharjah 2%).',
    share: 'Share this comparison',
    whatsapp: 'WhatsApp',
    copyLink: 'Copy link',
    copied: 'Link copied',
    moreSurface: 'More m²',
    higherYield: 'Higher net yield',
    lowerFees: 'Lower fees',
    methodTitle: 'Method',
    methodBody:
      'Tivela medians, structured around public BAM–ANCFCC IPAI (Morocco), DLD / Dubai Pulse, ADREC (Abu Dhabi) and asking-price indices for Ras Al Khaimah and Sharjah. Budget is an all-in envelope: purchase price = budget / (1 + jurisdiction fee rate). Surface = price / median per m². The projection compounds the YoY trend over five years and adds five years of net rent, excluding exceptional vacancy and capital-gains tax.',
    sources: 'Indicative sources · IPAI · DLD · ADREC · Bayut asking · market-standard fee schedules',
    presets: 'Signature pairs',
    cityFilter: 'City',
    emirateFilter: 'Emirate',
    cardsTitle: 'Hub zones',
    openCompare: 'Open the comparator'
  },
  ar: {
    metaTitle: 'سوقان استثنائيان · المغرب والإمارات العربية المتحدة — تيڤيلا',
    metaDescription:
      'مستكشف إقليمي المغرب ↔ الإمارات: متوسط سعر المتر والعائد الصافي ورسوم الاقتناء في الدار البيضاء والرباط ومراكش وطنجة وأكادير ودبي وأبوظبي ورأس الخيمة والشارقة.',
    eyebrow: 'سوقان استثنائيان · المغرب والإمارات العربية المتحدة',
    titleBefore: 'قطبان،',
    titleAccent: 'ممر واحد',
    titleAfter: 'استثنائي.',
    title: 'قطبان وممر استثنائي.',
    subtitle:
      'خرائط جغرافية حقيقية للمغرب والإمارات العربية المتحدة. الوسيط والعائد الصافي ورسوم الإمارة ومقارن متزامن — دون خريطة عالم.',
    disclaimer: 'أرقام إرشادية وغير تعاقدية. ليست تقييماً ولا عرضاً.',
    explorerEyebrow: 'المستكشف الإقليمي',
    explorerTitle: 'قطبا المغرب والإمارات',
    explorerLead: 'بدّل القطب والمس منطقة: البطاقة والقائمة والمقارن تبقى متزامنة.',
    hubMorocco: 'المغرب',
    hubUae: 'الإمارات العربية المتحدة',
    hubCompare: 'مقارن المغرب ↔ الإمارات',
    corridor: 'ممر الدار البيضاء ↔ أبوظبي · دبي · رأس الخيمة',
    market: 'السوق',
    asset: 'العقار',
    sort: 'ترتيب',
    unit: 'الوحدة',
    allMarkets: 'الكل',
    morocco: 'المغرب',
    dubai: 'دبي',
    uae: 'الإمارات العربية المتحدة',
    allAssets: 'الكل',
    villa: 'فيلا',
    apartment: 'شقة',
    land: 'أرض',
    sortPrice: 'السعر/م²',
    sortYield: 'العائد الصافي',
    sortYoy: 'اتجاه سنوي',
    moroccoPlate: 'خريطة المغرب',
    dubaiPlate: 'خريطة دبي',
    uaePlate: 'خريطة الإمارات العربية المتحدة',
    atlantic: 'الأطلسي',
    gulf: 'الخليج',
    mediterranean: 'المتوسط',
    inspectHint: 'اختر منطقة على الخريطة أو من القائمة.',
    median: 'السعر الوسيط',
    range: 'نطاق P10–P90',
    layerPlan: 'مخطط',
    layerSatellite: 'قمر صناعي',
    mapLoading: 'جارٍ تحميل الخريطة الجغرافية…',
    simulate: 'افتح المحاكي',
    rentalTaxAe: '0٪ ضريبة دخل على الإيجار للأشخاص الطبيعيين في الإمارات.',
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
    comparatorEyebrow: 'مقارن المغرب ↔ الإمارات',
    comparatorTitle: 'العائد الصافي والرسوم والضريبة.',
    comparatorLead:
      'المساحة الممكنة ورسوم الدخول حسب الولاية والإيجار الصافي وتوقع 5 سنوات. المغرب 6.6٪ · دائرة أراضي دبي 4٪ · أبوظبي 2٪ · 0٪ ضريبة دخل إيجاري في الإمارات.',
    zoneA: 'المنطقة أ',
    zoneB: 'المنطقة ب',
    budget: 'الميزانية الإجمالية شاملة الرسوم',
    budgetHint: 'منزلق من 1 500 000 إلى 30 000 000 درهم، محوّل إلى الوحدة المختارة.',
    surface: 'المساحة الممكن اقتناؤها',
    fees: 'رسوم الاقتناء',
    feesMa: 'المغرب 6.6٪ — تسجيل 4٪، محافظة عقارية 1.5٪، موثق حوالي 1.1٪.',
    feesAe: 'الإمارات — رسوم التسجيل حسب الإمارة، دون عمولة الوكالة.',
    feesDubai: 'دبي 4٪ — دائرة الأراضي؛ العرف غالباً يحمّل المشتري كامل النسبة.',
    feesAbuDhabi: 'أبوظبي 2٪ — تسجيل دائرة البلديات، فرضية المشتري.',
    feesRak: 'رأس الخيمة 2٪ — رسم تسجيل المشتري دون سند الملكية.',
    feesSharjah: 'الشارقة 2٪ — رسم المشتري دون 1٪ البائع وسند الملكية.',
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
      'الإمارات العربية المتحدة: 0٪ ضريبة دخل على الإيجار للأشخاص الطبيعيين في كل إمارة. إعادة الأموال حرة مبدئياً وفق القواعد المصرفية. رسوم الدخول تبقى رسوم الإمارة (دبي 4٪، أبوظبي 2٪، رأس الخيمة 2٪، الشارقة 2٪).',
    share: 'شارك هذه المقارنة',
    whatsapp: 'واتساب',
    copyLink: 'نسخ الرابط',
    copied: 'تم نسخ الرابط',
    moreSurface: 'مساحة أكبر',
    higherYield: 'عائد صافٍ أعلى',
    lowerFees: 'رسوم أقل',
    methodTitle: 'المنهج',
    methodBody:
      'متوسطات تيڤيلا، مبنية على مراجع BAM–ANCFCC IPAI (المغرب) وDLD / Dubai Pulse وADREC (أبوظبي) ومؤشرات أسعار العرض لرأس الخيمة والشارقة. الميزانية ظرف شامل: سعر الاقتناء = الميزانية / (1 + نسبة رسوم الولاية). المساحة = السعر / الوسيط للمتر. التوقع يراكم الاتجاه السنوي على خمس سنوات ويضيف خمس سنوات من الإيجار الصافي، دون شغور استثنائي ودون ضريبة فائض القيمة.',
    sources: 'مصادر إرشادية · IPAI · DLD · ADREC · أسعار Bayut · جداول الرسوم السوقية',
    presets: 'أزواج مميزة',
    cityFilter: 'المدينة',
    emirateFilter: 'الإمارة',
    cardsTitle: 'مناطق القطب',
    openCompare: 'افتح المقارن'
  }
};

export function marketLabel(copy: CarteCopy, market: MarketFilter): string {
  if (market === 'MA') return copy.morocco;
  if (market === 'AE') return copy.uae;
  return copy.allMarkets;
}

export function hubLabel(copy: CarteCopy, hub: HubId): string {
  if (hub === 'AE') return copy.hubUae;
  if (hub === 'compare') return copy.hubCompare;
  return copy.hubMorocco;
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

export function feeCopy(copy: CarteCopy, zone: { market: 'MA' | 'AE'; emirate?: string }): string {
  if (zone.market === 'MA') return copy.feesMa;
  if (zone.emirate === 'abu-dhabi') return copy.feesAbuDhabi;
  if (zone.emirate === 'ras-al-khaimah') return copy.feesRak;
  if (zone.emirate === 'sharjah') return copy.feesSharjah;
  return copy.feesDubai;
}
