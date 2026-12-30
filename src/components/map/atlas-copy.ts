import type { Locale } from './atlas-geo';

export interface AtlasCopy {
  morocco: string;
  uae: string;
  compare: string;
  wholeCountry: string;
  search: string;
  budget: string;
  price: string;
  yield: string;
  area: string;
  sort: string;
  sortPrice: string;
  sortYield: string;
  sortArea: string;
  view3d: string;
  view2d: string;
  plan: string;
  satellite: string;
  legend: string;
  indicative: string;
  vsCity: string;
  report: string;
  compareCta: string;
  trueCost: string;
  coverage: string;
  coverageBody: string;
  empty: string;
  close: string;
  sheet: string;
  filters: string;
  loading: string;
  fallback: string;
  cityMedian: string;
  m2: string;
  perSqm: string;
  yoy: string;
  zones: string;
}

export const ATLAS_COPY: Record<Locale, AtlasCopy> = {
  fr: {
    morocco: 'Maroc',
    uae: 'Émirats',
    compare: 'Côte à côte',
    wholeCountry: 'Pays',
    search: 'Ville, zone, budget, rendement…',
    budget: 'Budget',
    price: 'Prix / m²',
    yield: 'Rendement',
    area: 'm² possibles',
    sort: 'Trier',
    sortPrice: 'Prix',
    sortYield: 'Rendement',
    sortArea: 'Surface',
    view3d: '3D',
    view2d: '2D',
    plan: 'Plan',
    satellite: 'Satellite',
    legend: 'Lecture',
    indicative: 'Chiffres indicatifs, non contractuels.',
    vsCity: 'vs médiane ville',
    report: 'Rapport',
    compareCta: 'Comparer',
    trueCost: 'Coût réel',
    coverage: 'Demander la couverture',
    coverageBody: 'Aucune zone publiée pour cet émirat pour l’instant.',
    empty: 'Aucune zone ne correspond à cette recherche.',
    close: 'Fermer',
    sheet: 'Zone',
    filters: 'Filtres',
    loading: 'Chargement de la carte',
    fallback: 'Carte 2D — WebGL indisponible',
    cityMedian: 'Médiane ville',
    m2: 'm²',
    perSqm: '/ m²',
    yoy: 'Annuel',
    zones: 'zones'
  },
  en: {
    morocco: 'Morocco',
    uae: 'Emirates',
    compare: 'Side by side',
    wholeCountry: 'Country',
    search: 'City, zone, budget, yield…',
    budget: 'Budget',
    price: 'Price / m²',
    yield: 'Yield',
    area: 'Affordable m²',
    sort: 'Sort',
    sortPrice: 'Price',
    sortYield: 'Yield',
    sortArea: 'Area',
    view3d: '3D',
    view2d: '2D',
    plan: 'Plan',
    satellite: 'Satellite',
    legend: 'Reading',
    indicative: 'Indicative figures, not contractual.',
    vsCity: 'vs city median',
    report: 'Report',
    compareCta: 'Compare',
    trueCost: 'True cost',
    coverage: 'Request coverage',
    coverageBody: 'No published zone for this emirate yet.',
    empty: 'No zone matches this search.',
    close: 'Close',
    sheet: 'Zone',
    filters: 'Filters',
    loading: 'Loading the map',
    fallback: '2D map — WebGL unavailable',
    cityMedian: 'City median',
    m2: 'm²',
    perSqm: '/ m²',
    yoy: 'Year-on-year',
    zones: 'zones'
  },
  ar: {
    morocco: 'المغرب',
    uae: 'الإمارات',
    compare: 'جنباً إلى جنب',
    wholeCountry: 'البلد',
    search: 'مدينة أو منطقة أو ميزانية أو عائد…',
    budget: 'الميزانية',
    price: 'السعر / م²',
    yield: 'العائد',
    area: 'م² ممكنة',
    sort: 'ترتيب',
    sortPrice: 'السعر',
    sortYield: 'العائد',
    sortArea: 'المساحة',
    view3d: 'ثلاثي الأبعاد',
    view2d: 'ثنائي الأبعاد',
    plan: 'مخطط',
    satellite: 'قمر صناعي',
    legend: 'القراءة',
    indicative: 'أرقام إرشادية وغير تعاقدية.',
    vsCity: 'مقابل وسيط المدينة',
    report: 'التقرير',
    compareCta: 'قارن',
    trueCost: 'التكلفة الكاملة',
    coverage: 'طلب التغطية',
    coverageBody: 'لا منطقة منشورة لهذه الإمارة بعد.',
    empty: 'لا منطقة تطابق هذا البحث.',
    close: 'إغلاق',
    sheet: 'المنطقة',
    filters: 'عوامل التصفية',
    loading: 'جارٍ تحميل الخريطة',
    fallback: 'خريطة ثنائية الأبعاد — WebGL غير متاح',
    cityMedian: 'وسيط المدينة',
    m2: 'م²',
    perSqm: '/ م²',
    yoy: 'سنوي',
    zones: 'مناطق'
  }
};
