import type { CarteLocale } from './zones';

export interface AtlasCopy {
  searchPlaceholder: string;
  searchEmpty: string;
  morocco: string;
  uae: string;
  compare: string;
  allPlaces: string;
  zonesMode: string;
  listingsMode: string;
  listingsEmptyTitle: string;
  listingsEmptyBody: string;
  listingsEmptyCta: string;
  zoneFirstLead: string;
  filters: string;
  types: string;
  allTypes: string;
  villa: string;
  apartment: string;
  penthouse: string;
  land: string;
  offplan: string;
  priceRange: string;
  rooms: string;
  area: string;
  floors: string;
  from: string;
  to: string;
  reset: string;
  saveSearch: string;
  savedSearches: string;
  savedEmpty: string;
  draw: string;
  drawHint: string;
  clearDraw: string;
  commute: string;
  commuteHint: string;
  minutes: string;
  drive: string;
  walk: string;
  isoUnavailable: string;
  view2d: string;
  view3d: string;
  plan: string;
  satellite: string;
  heatPrice: string;
  heatYield: string;
  heatTrend: string;
  heatOff: string;
  pois: string;
  insights: string;
  nearby: string;
  listingsInZone: string;
  noListingInZone: string;
  sample: string;
  confidence: string;
  compareZones: string;
  results: string;
  inView: string;
  emptyFilters: string;
  emptyEmirate: string;
  emptyEmirateBody: string;
  fallbackTitle: string;
  fallbackBody: string;
  loading: string;
  close: string;
  openZone: string;
  openListing: string;
  estimateCta: string;
  median: string;
  yield: string;
  trend: string;
  fees: string;
  sourceDb: string;
  sourceCatalog: string;
  sheetPeek: string;
  apply: string;
  histogram: string;
  any: string;
  plus: string;
  asking: string;
  askingLead: string;
  estimate: string;
  estimateLead: string;
  p25p75: string;
  modeled: string;
  ipai: string;
  ipaiLead: string;
  searchArea: string;
  locate: string;
  fullscreen: string;
  listView: string;
  carouselView: string;
  intentBuy: string;
  intentRent: string;
  intentInvest: string;
  coverageRequest: string;
  watchZone: string;
  budgetArea: string;
  tour: string;
  tourStop: string;
  tourNext: string;
  tourPrev: string;
  tourEnd: string;
  columns: string;
  lightDay: string;
  lightDawn: string;
  lightDusk: string;
  lightNight: string;
  mission: string;
  budgetLens: string;
  battle: string;
  shortlist: string;
  shareMap: string;
  copiedMap: string;
  lifestyle: string;
  straightLine: string;
}

export const ATLAS_COPY: Record<CarteLocale, AtlasCopy> = {
  fr: {
    searchPlaceholder: 'Ville, quartier, émirat, bien…',
    searchEmpty: 'Aucun lieu correspondant.',
    morocco: 'Maroc',
    uae: 'Émirats',
    compare: 'Comparer',
    allPlaces: 'Tout le territoire',
    zonesMode: 'Zones de marché',
    listingsMode: 'Annonces',
    listingsEmptyTitle: 'Le catalogue public est encore vide.',
    listingsEmptyBody:
      'Aucune annonce réelle n’est publiée pour l’instant. La carte reste lisible grâce aux médianes de zone sourcées — jamais des biens inventés.',
    listingsEmptyCta: 'Voir la collection',
    zoneFirstLead: 'Lecture zone d’abord : prix au m², rendement et tendance, même sans annonce.',
    filters: 'Filtres',
    types: 'Type de bien',
    allTypes: 'Tous',
    villa: 'Villa',
    apartment: 'Appartement',
    penthouse: 'Penthouse',
    land: 'Terrain',
    offplan: 'Off-plan',
    priceRange: 'Fourchette de prix',
    rooms: 'Pièces',
    area: 'Surface',
    floors: 'Niveaux',
    from: 'De',
    to: 'À',
    reset: 'Réinitialiser',
    saveSearch: 'Enregistrer la recherche',
    savedSearches: 'Recherches enregistrées',
    savedEmpty: 'Aucune recherche enregistrée sur cet appareil.',
    draw: 'Dessiner une zone',
    drawHint: 'Cliquez pour poser les sommets, double-cliquez pour fermer.',
    clearDraw: 'Effacer le tracé',
    commute: 'Temps de trajet',
    commuteHint: 'Cliquez un point d’intérêt ou la carte, puis choisissez 10, 15 ou 30 min.',
    minutes: 'min',
    drive: 'Voiture',
    walk: 'À pied',
    isoUnavailable: 'Isochrone indisponible pour ce point.',
    view2d: '2D',
    view3d: '3D',
    plan: 'Plan',
    satellite: 'Satellite',
    heatPrice: 'Prix / m²',
    heatYield: 'Rendement',
    heatTrend: 'Tendance',
    heatOff: 'Sans chaleur',
    pois: 'Lieux utiles',
    insights: 'Lecture de zone',
    nearby: 'Zones voisines',
    listingsInZone: 'Annonces dans cette zone',
    noListingInZone: 'Pas encore d’annonce publiée ici. La médiane de zone reste la référence.',
    sample: 'Échantillon',
    confidence: 'Confiance',
    compareZones: 'Comparer cette zone',
    results: 'Résultats',
    inView: 'dans la vue',
    emptyFilters: 'Aucune zone ni annonce ne correspond à ces filtres.',
    emptyEmirate: 'Pas encore de médiane sourcée pour cet émirat.',
    emptyEmirateBody:
      'Ajman, Umm Al Quwain et Fujaïrah sont dans le corridor Tivela. Nous n’affichons aucun chiffre tant qu’un agrégat réel n’est pas publié.',
    fallbackTitle: 'Carte 3D indisponible',
    fallbackBody: 'Ce navigateur n’expose pas WebGL. Voici la même lecture de marché en liste géographique, sans carte schématique.',
    loading: 'Chargement de la carte architecturale…',
    close: 'Fermer',
    openZone: 'Ouvrir le guide marché',
    openListing: 'Ouvrir l’annonce',
    estimateCta: 'Estimer',
    median: 'Médiane',
    yield: 'Rendement net',
    trend: 'Tendance',
    fees: 'Frais d’entrée',
    sourceDb: 'Médianes issues de la table market_zones.',
    sourceCatalog: 'Médianes du référentiel Tivela (IPAI, DLD, ADREC) en attendant la table.',
    sheetPeek: 'Résultats et filtres',
    apply: 'Appliquer',
    histogram: 'Distribution des médianes',
    any: 'Tous',
    plus: '5+',
    asking: 'Prix demandé observé',
    askingLead: 'Médiane d’annonces Mubawab actives, 13–27 déc. 2026. Prix demandés, pas des transactions. Source unique.',
    estimate: 'Estimation',
    estimateLead: 'Agrégat Tivela indicatif. P10/P90 et rendement net sont des estimations, pas des observations.',
    p25p75: 'Fourchette P25–P75',
    modeled: 'Estimation',
    ipai: 'IPAI officiel',
    ipaiLead: 'Indice BAM–ANCFCC T3 2026 : mouvement des prix, jamais un niveau en dirhams.',
    searchArea: 'Rechercher dans cette zone',
    locate: 'Ma position',
    fullscreen: 'Plein écran',
    listView: 'Liste',
    carouselView: 'Carrousel',
    intentBuy: 'Acheter',
    intentRent: 'Louer',
    intentInvest: 'Investir',
    coverageRequest: 'Demander la couverture de cet émirat',
    watchZone: 'Surveiller cette zone',
    budgetArea: 'Surface estimée pour ce budget',
    tour: 'Visite guidée',
    tourStop: 'Étape',
    tourNext: 'Suivant',
    tourPrev: 'Précédent',
    tourEnd: 'Terminer',
    columns: 'Colonnes 3D',
    lightDay: 'Jour',
    lightDawn: 'Aube',
    lightDusk: 'Crépuscule',
    lightNight: 'Nuit',
    mission: 'Lecture corridor',
    budgetLens: 'Ce que le budget achète',
    battle: 'Duel de zones',
    shortlist: 'Shortlist',
    shareMap: 'Partager la carte',
    copiedMap: 'Lien copié',
    lifestyle: 'Cadre de vie',
    straightLine: 'Distance à vol d’oiseau'
  },
  en: {
    searchPlaceholder: 'City, district, emirate, listing…',
    searchEmpty: 'No matching place.',
    morocco: 'Morocco',
    uae: 'UAE',
    compare: 'Compare',
    allPlaces: 'Whole territory',
    zonesMode: 'Market zones',
    listingsMode: 'Listings',
    listingsEmptyTitle: 'The public catalogue is still empty.',
    listingsEmptyBody:
      'No real listing is published yet. The map stays readable through sourced zone medians — never invented homes.',
    listingsEmptyCta: 'Browse the collection',
    zoneFirstLead: 'Zone-first reading: price per m², yield and trend, even with zero listings.',
    filters: 'Filters',
    types: 'Property type',
    allTypes: 'All',
    villa: 'Villa',
    apartment: 'Apartment',
    penthouse: 'Penthouse',
    land: 'Land',
    offplan: 'Off-plan',
    priceRange: 'Price range',
    rooms: 'Rooms',
    area: 'Area',
    floors: 'Floors',
    from: 'From',
    to: 'To',
    reset: 'Reset',
    saveSearch: 'Save this search',
    savedSearches: 'Saved searches',
    savedEmpty: 'No search saved on this device.',
    draw: 'Draw to search',
    drawHint: 'Click to drop vertices, double-click to close.',
    clearDraw: 'Clear drawing',
    commute: 'Commute time',
    commuteHint: 'Click a point of interest or the map, then pick 10, 15 or 30 min.',
    minutes: 'min',
    drive: 'Drive',
    walk: 'Walk',
    isoUnavailable: 'Isochrone unavailable for this point.',
    view2d: '2D',
    view3d: '3D',
    plan: 'Plan',
    satellite: 'Satellite',
    heatPrice: 'Price / m²',
    heatYield: 'Yield',
    heatTrend: 'Trend',
    heatOff: 'No heat',
    pois: 'Useful places',
    insights: 'Zone reading',
    nearby: 'Nearby zones',
    listingsInZone: 'Listings in this zone',
    noListingInZone: 'No published listing here yet. The zone median remains the reference.',
    sample: 'Sample',
    confidence: 'Confidence',
    compareZones: 'Compare this zone',
    results: 'Results',
    inView: 'in view',
    emptyFilters: 'No zone or listing matches these filters.',
    emptyEmirate: 'No sourced median for this emirate yet.',
    emptyEmirateBody:
      'Ajman, Umm Al Quwain and Fujairah sit on the Tivela corridor. We show no figure until a real aggregate is published.',
    fallbackTitle: '3D map unavailable',
    fallbackBody: 'This browser does not expose WebGL. Here is the same market reading as a geographic list, with no schematic map.',
    loading: 'Loading the architectural map…',
    close: 'Close',
    openZone: 'Open the market guide',
    openListing: 'Open the listing',
    estimateCta: 'Estimate',
    median: 'Median',
    yield: 'Net yield',
    trend: 'Trend',
    fees: 'Entry fees',
    sourceDb: 'Medians read from the market_zones table.',
    sourceCatalog: 'Tivela reference medians (IPAI, DLD, ADREC) until the table is populated.',
    sheetPeek: 'Results and filters',
    apply: 'Apply',
    histogram: 'Median distribution',
    any: 'Any',
    plus: '5+',
    asking: 'Observed asking price',
    askingLead: 'Median of active Mubawab listings, 13–27 Dec 2026. Asking prices, not transactions. Single source.',
    estimate: 'Estimate',
    estimateLead: 'Indicative Tivela aggregate. P10/P90 and net yield are estimates, not observations.',
    p25p75: 'P25–P75 range',
    modeled: 'Estimate',
    ipai: 'Official IPAI',
    ipaiLead: 'BAM–ANCFCC index Q3 2026: price movement, never a dirham level.',
    searchArea: 'Search this area',
    locate: 'My location',
    fullscreen: 'Fullscreen',
    listView: 'List',
    carouselView: 'Carousel',
    intentBuy: 'Buy',
    intentRent: 'Rent',
    intentInvest: 'Invest',
    coverageRequest: 'Request coverage for this emirate',
    watchZone: 'Watch this zone',
    budgetArea: 'Estimated area for this budget',
    tour: 'Guided tour',
    tourStop: 'Stop',
    tourNext: 'Next',
    tourPrev: 'Previous',
    tourEnd: 'End tour',
    columns: '3D columns',
    lightDay: 'Day',
    lightDawn: 'Dawn',
    lightDusk: 'Dusk',
    lightNight: 'Night',
    mission: 'Corridor reading',
    budgetLens: 'What this budget buys',
    battle: 'Zone battle',
    shortlist: 'Shortlist',
    shareMap: 'Share this map',
    copiedMap: 'Link copied',
    lifestyle: 'Lifestyle',
    straightLine: 'Straight-line distance'
  },
  ar: {
    searchPlaceholder: 'مدينة، حي، إمارة، عقار…',
    searchEmpty: 'لا مكان مطابق.',
    morocco: 'المغرب',
    uae: 'الإمارات',
    compare: 'مقارنة',
    allPlaces: 'كامل التراب',
    zonesMode: 'مناطق السوق',
    listingsMode: 'الإعلانات',
    listingsEmptyTitle: 'الكتالوج العام ما يزال فارغاً.',
    listingsEmptyBody: 'لا إعلان حقيقي منشور بعد. تبقى الخريطة مقروءة عبر متوسطات المناطق الموثقة — دون عقارات مختلقة.',
    listingsEmptyCta: 'تصفح المجموعة',
    zoneFirstLead: 'قراءة المنطقة أولاً: السعر للمتر والعائد والاتجاه حتى دون إعلانات.',
    filters: 'عوامل التصفية',
    types: 'نوع العقار',
    allTypes: 'الكل',
    villa: 'فيلا',
    apartment: 'شقة',
    penthouse: 'بنتهاوس',
    land: 'أرض',
    offplan: 'على الخارطة',
    priceRange: 'نطاق السعر',
    rooms: 'الغرف',
    area: 'المساحة',
    floors: 'الطوابق',
    from: 'من',
    to: 'إلى',
    reset: 'إعادة ضبط',
    saveSearch: 'حفظ البحث',
    savedSearches: 'عمليات البحث المحفوظة',
    savedEmpty: 'لا بحث محفوظ على هذا الجهاز.',
    draw: 'ارسم للبحث',
    drawHint: 'انقر لوضع الرؤوس ثم انقر مرتين للإغلاق.',
    clearDraw: 'مسح الرسم',
    commute: 'زمن التنقل',
    commuteHint: 'انقر معلماً أو الخريطة ثم اختر 10 أو 15 أو 30 دقيقة.',
    minutes: 'د',
    drive: 'سيارة',
    walk: 'مشياً',
    isoUnavailable: 'تعذر حساب نطاق الزمن لهذه النقطة.',
    view2d: '2D',
    view3d: '3D',
    plan: 'مخطط',
    satellite: 'قمر صناعي',
    heatPrice: 'السعر / م²',
    heatYield: 'العائد',
    heatTrend: 'الاتجاه',
    heatOff: 'بدون حرارة',
    pois: 'أماكن مفيدة',
    insights: 'قراءة المنطقة',
    nearby: 'مناطق مجاورة',
    listingsInZone: 'إعلانات هذه المنطقة',
    noListingInZone: 'لا إعلان منشور هنا بعد. متوسط المنطقة يبقى المرجع.',
    sample: 'العينة',
    confidence: 'الثقة',
    compareZones: 'قارن هذه المنطقة',
    results: 'النتائج',
    inView: 'في المشهد',
    emptyFilters: 'لا منطقة ولا إعلان يطابق هذه التصفية.',
    emptyEmirate: 'لا متوسط موثق لهذه الإمارة بعد.',
    emptyEmirateBody: 'عجمان وأم القيوين والفجيرة ضمن ممر تيڤيلا. لا نعرض أي رقم قبل نشر مجمع حقيقي.',
    fallbackTitle: 'الخريطة ثلاثية الأبعاد غير متاحة',
    fallbackBody: 'هذا المتصفح لا يوفّر WebGL. هذه القراءة السوقية نفسها كقائمة جغرافية دون خريطة تخطيطية.',
    loading: 'جارٍ تحميل الخريطة المعمارية…',
    close: 'إغلاق',
    openZone: 'افتح دليل السوق',
    openListing: 'افتح الإعلان',
    estimateCta: 'قدّر',
    median: 'الوسيط',
    yield: 'العائد الصافي',
    trend: 'الاتجاه',
    fees: 'رسوم الدخول',
    sourceDb: 'المتوسطات من جدول market_zones.',
    sourceCatalog: 'متوسطات مرجع تيڤيلا (IPAI وDLD وADREC) إلى حين تعبئة الجدول.',
    sheetPeek: 'النتائج والتصفية',
    apply: 'تطبيق',
    histogram: 'توزيع المتوسطات',
    any: 'الكل',
    plus: '5+',
    asking: 'سعر العرض المرصود',
    askingLead: 'وسيط إعلانات Mubawab النشطة، 13–27 ديسمبر 2026. أسعار مطلوبة وليست معاملات. مصدر واحد.',
    estimate: 'تقدير',
    estimateLead: 'مجمع تيڤيلا إرشادي. P10/P90 والعائد الصافي تقديرات وليست مشاهدات.',
    p25p75: 'نطاق P25–P75',
    modeled: 'تقدير',
    ipai: 'مؤشر IPAI الرسمي',
    ipaiLead: 'مؤشر BAM–ANCFCC للربع الثالث 2026: حركة الأسعار وليس مستوى بالدرهم.',
    searchArea: 'ابحث في هذه المنطقة',
    locate: 'موقعي',
    fullscreen: 'ملء الشاشة',
    listView: 'قائمة',
    carouselView: 'شريط',
    intentBuy: 'شراء',
    intentRent: 'كراء',
    intentInvest: 'استثمار',
    coverageRequest: 'اطلب تغطية هذه الإمارة',
    watchZone: 'راقب هذه المنطقة',
    budgetArea: 'المساحة المقدرة لهذه الميزانية',
    tour: 'جولة موجّهة',
    tourStop: 'محطة',
    tourNext: 'التالي',
    tourPrev: 'السابق',
    tourEnd: 'إنهاء الجولة',
    columns: 'أعمدة ثلاثية الأبعاد',
    lightDay: 'نهار',
    lightDawn: 'فجر',
    lightDusk: 'غسق',
    lightNight: 'ليل',
    mission: 'قراءة الممر',
    budgetLens: 'ما تشتريه الميزانية',
    battle: 'مبارزة المناطق',
    shortlist: 'القائمة المختصرة',
    shareMap: 'شارك الخريطة',
    copiedMap: 'تم نسخ الرابط',
    lifestyle: 'نمط الحياة',
    straightLine: 'مسافة بخط مستقيم'
  }
};
