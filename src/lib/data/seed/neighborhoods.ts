import type { Neighborhood } from '../../types';

// Quartiers prime — prix & rendements indicatifs, structurés autour des référentiels
// publics DLD / Dubai Pulse (Dubaï) et BAM–ANCFCC IPAI (Maroc). Remplaçables en base.
export const neighborhoods: Neighborhood[] = [
  {
    id: 'n1',
    slug: 'anfa-prestige',
    city: 'casablanca',
    city_label_fr: 'Casablanca',
    city_label_en: 'Casablanca',
    city_label_ar: 'الدار البيضاء',
    country: 'MA',
    name_fr: 'Casa Anfa',
    name_en: 'Casa Anfa',
    name_ar: 'أنفا',
    avg_price: 24500,
    price_unit: 'mad_sqm',
    avg_yield: 4.3,
    highlights_fr: ['Ancien aéroport reconverti', 'Golf urbain 9 trous', 'Écoles internationales', 'Centre d’affaires Casablanca Finance City'],
    highlights_en: ['Reconverted former airport district', '9-hole urban golf', 'International schools', 'Casablanca Finance City business hub'],
    highlights_ar: ['حي المطار القديم المؤَهَّل', 'ملعب غولف حضري بـ9 حفرات', 'مدارس دولية', 'المركز المالي لالدار البيضاء'],
    description_fr:
      'Le prolongement le plus silencieux de Casablanca : grandes emprises, golf urbain, villas basses et résidences de standing tournées vers la lumière atlantique. Le quartier le plus recherché de la ville pour les actifs patrimoniaux.',
    description_en:
      'Casablanca’s quietest extension: generous plots, an urban golf course, low villas and premium residences turned toward the Atlantic light. The city’s most sought-after district for wealth assets.',
    description_ar:
      'أهدأ امتداد للدار البيضاء: قطع أراضٍ واسعة، ملعب غولف حضري، فلل منخفضة ومشاريع سكنية راقية تتجه نحو ضوء المحيط الأطلسي. أكثر الأحياء طلبًا في المدينة للأصول العقارية الفاخرة.',
    lat: 33.583,
    lng: -7.641
  },
  {
    id: 'n2',
    slug: 'bouskoura-golf',
    city: 'casablanca',
    city_label_fr: 'Casablanca',
    city_label_en: 'Casablanca',
    city_label_ar: 'الدار البيضاء',
    country: 'MA',
    name_fr: 'Bouskoura Golf City',
    name_en: 'Bouskoura Golf City',
    name_ar: 'بوسكورة جولف سيتي',
    avg_price: 15800,
    price_unit: 'mad_sqm',
    avg_yield: 4.9,
    highlights_fr: ['Golf de Bouskoura 18 trous', 'Écoles internationales', 'Villas & maisons jumelées', '15 min de Casa Anfa'],
    highlights_en: ['18-hole Bouskoura golf', 'International schools', 'Villas & townhouses', '15 min from Casa Anfa'],
    highlights_ar: ['ملعب بوسكورة 18 حفرة', 'مدارس دولية', 'فلل ومنازل متلاصقة', '15 دقيقة من أنفا'],
    description_fr:
      'La villégiature de référence des Casablancais fortunés : un golf 18 trous planté de cèdres, des lotissements de villas calmes, et une clientèle MRE qui y installe sa résidence principale.',
    description_en:
      'The reference retreat for wealthy Casablancais: an 18-hole golf course planted with cedars, quiet villa estates, and an MRE clientele settling their primary residence here.',
    description_ar:
      'المصيف المرجعي لأثرياء الدار البيضاء: ملعب غولف بـ18 حفرة محاط بأشجار الأرز، مجمعات فلل هادئة، وزبائن مغاربة العالم المقيمين هناك بشكل دائم.',
    lat: 33.4696,
    lng: -7.677
  },
  {
    id: 'n3',
    slug: 'dar-bouazza-ocean',
    city: 'casablanca',
    city_label_fr: 'Casablanca',
    city_label_en: 'Casablanca',
    city_label_ar: 'الدار البيضاء',
    country: 'MA',
    name_fr: 'Dar Bouazza',
    name_en: 'Dar Bouazza',
    name_ar: 'دار بوعزة',
    avg_price: 17200,
    price_unit: 'mad_sqm',
    avg_yield: 5.1,
    highlights_fr: ['Littoral atlantique', 'Plages & spot de surf', 'Résidences balnéaires', 'Villas vue océan'],
    highlights_en: ['Atlantic coastline', 'Beaches & surf spots', 'Seaside residences', 'Ocean-view villas'],
    highlights_ar: ['الساحل الأطلسي', 'شواطئ ومواقع ركوب الأمواج', 'مشاريع ساحلية', 'فلل بإطلالة على المحيط'],
    description_fr:
      'Le front de mer sud de Casablanca : criques, falaises basses et villas contemporaines suspendues au-dessus de l’Atlantique. Forte demande locative saisonnière.',
    description_en:
      'Casablanca’s southern seafront: coves, low cliffs and contemporary villas suspended above the Atlantic. Strong seasonal rental demand.',
    description_ar:
      'الواجهة البحرية الجنوبية للدار البيضاء: خلجان وصخور منخفضة وفلل عصرية معلقة فوق المحيط الأطلسي. طلب قوي على الإيجار الموسمي.',
    lat: 33.533,
    lng: -7.783
  },
  {
    id: 'n4',
    slug: 'californie',
    city: 'casablanca',
    city_label_fr: 'Casablanca',
    city_label_en: 'Casablanca',
    city_label_ar: 'الدار البيضاء',
    country: 'MA',
    name_fr: 'Californie',
    name_en: 'Californie',
    name_ar: 'كاليفورنيا',
    avg_price: 21000,
    price_unit: 'mad_sqm',
    avg_yield: 4.5,
    highlights_fr: ['Villas des années 40–70', 'Ambassades & consulats', 'Végétation dense', 'Proximité Anfa & centre'],
    highlights_en: ['1940s–70s villas', 'Embassies & consulates', 'Dense vegetation', 'Near Anfa & center'],
    highlights_ar: ['فلل من الأربعينيات إلى السبعينيات', 'سفارات وقنصليات', 'غطاء نباتي كثيف', 'قرب أنفا والمركز'],
    description_fr:
      'L’adresse historique de la bourgeoisie casablancaise : villas à jardins, allées plantées, un calme rare à dix minutes du centre-ville.',
    description_en:
      'The historic address of the Casablanca bourgeoisie: garden villas, tree-lined lanes, a rare calm ten minutes from downtown.',
    description_ar:
    'العنوان التاريخي لبرجوازية الدار البيضاء: فلل بحدائق، أزقة مزروعة بالأشجار، هدوء نادر على بعد عشر دقائق من وسط المدينة.',
    lat: 33.545,
    lng: -7.633
  },
  {
    id: 'n5',
    slug: 'palmeraie',
    city: 'marrakech',
    city_label_fr: 'Marrakech',
    city_label_en: 'Marrakesh',
    city_label_ar: 'مراكش',
    country: 'MA',
    name_fr: 'Palmeraie',
    name_en: 'Palmeraie',
    name_ar: 'النخيل',
    avg_price: 27500,
    price_unit: 'mad_sqm',
    avg_yield: 5.4,
    highlights_fr: ['1 000 hectares de palmiers', 'Golfs & resorts 5 étoiles', 'Villas avec piscine', 'Location saisonnière internationale'],
    highlights_en: ['1,000 hectares of palm groves', 'Golf courses & 5-star resorts', 'Villas with pools', 'International seasonal rentals'],
    highlights_ar: ['1000 هكتار من بساتين النخيل', 'ملاعب غولف ومنتجعات 5 نجوم', 'فلل مع مسابح', 'إيجارات موسمية دولية'],
    description_fr:
      'La Palmeraie de Marrakech concentre les plus belles villas de loisir du Royaume : domaines plantés de palmiers centenaires, golfs, et une occupation saisonnière européenne et golfe.',
    description_en:
      'Marrakech’s Palmeraie concentrates the Kingdom’s finest leisure villas: estates planted with century-old palms, golf courses, and a European and Gulf seasonal occupancy.',
    description_ar:
    'تحتضن نخيل مراكش أجمل فلل الاستجمام في المملكة: ضياعات مغروسة بنخيل معمّر، ملاعب غولف، وإشغال موسمي أوروبي وخليجي.',
    lat: 31.635,
    lng: -7.987
  },
  {
    id: 'n6',
    slug: 'hivernage',
    city: 'marrakech',
    city_label_fr: 'Marrakech',
    city_label_en: 'Marrakesh',
    city_label_ar: 'مراكش',
    country: 'MA',
    name_fr: 'Hivernage',
    name_en: 'Hivernage',
    name_ar: 'إفرنان',
    avg_price: 24000,
    price_unit: 'mad_sqm',
    avg_yield: 5.0,
    highlights_fr: ['Quartier des palaces', 'Résidences de standing', 'À pied de la médina', 'Vie nocturne raffinée'],
    highlights_en: ['Palace hotels district', 'Premium residences', 'Walking distance to the medina', 'Refined nightlife'],
    highlights_ar: ['حي القصور الفندقية', 'مشاريع سكنية راقية', 'على بعد خطوات من المدينة القديمة', 'حياة ليلية راقية'],
    description_fr:
      'Le quartier des palaces : entre la rempart de la médina et les jardins, résidences de standing, tables gastronomiques et une clientèle internationale permanente.',
    description_en:
      'The palace district: between the medina ramparts and the gardens, premium residences, gastronomic tables and a permanent international clientele.',
    description_ar:
    'حي القصور: بين أسوار المدينة القديمة والحدائق، مشاريع سكنية راقية ومطاعم راقية وزبائن دوليون دائمون.',
    lat: 31.625,
    lng: -8.006
  },
  {
    id: 'n7',
    slug: 'malabata',
    city: 'tanger',
    city_label_fr: 'Tanger',
    city_label_en: 'Tangier',
    city_label_ar: 'طنجة',
    country: 'MA',
    name_fr: 'Malabata',
    name_en: 'Malabata',
    name_ar: 'مالاباطا',
    avg_price: 18500,
    price_unit: 'mad_sqm',
    avg_yield: 5.2,
    highlights_fr: ['Baie de Tanger', 'Vue détroit de Gibraltar', 'Plages & marina', 'Villas panoramiques'],
    highlights_en: ['Tangier bay', 'Strait of Gibraltar views', 'Beaches & marina', 'Panoramic villas'],
    highlights_ar: ['خليج طنجة', 'إطلالة على مضيق جبل طارق', 'شواطئ ومرسى', 'فلل بانورامية'],
    description_fr:
      'La baie est de Tanger : villas contemporaines face au détroit, à 30 minutes de l’Espagne — la deuxième résidence préférée des Européens au Maroc.',
    description_en:
      'Tangier’s eastern bay: contemporary villas facing the strait, 30 minutes from Spain — the second favorite residence of Europeans in Morocco.',
    description_ar:
    'الخليج الشرقي لطنجة: فلل عصرية في مواجهة المضيق، على بعد 30 دقيقة من إسبانيا — ثاني أفضل مقر سكني للأوروبيين في المغرب.',
    lat: 35.775,
    lng: -5.783
  },
  {
    id: 'n8',
    slug: 'palm-jumeirah',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Palm Jumeirah',
    name_en: 'Palm Jumeirah',
    name_ar: 'نخيل جميرا',
    avg_price: 5200,
    price_unit: 'aed_sqft',
    avg_yield: 4.4,
    highlights_fr: ['L’adresse la plus rare de Dubaï', 'Plages privées', 'Vue sur la skyline', 'Villas Signature & apart-hotels'],
    highlights_en: ['Dubai’s rarest address', 'Private beaches', 'Skyline views', 'Signature villas & aparthotels'],
    highlights_ar: ['أندر عنوان في دبي', 'شواطئ خاصة', 'إطلالة على الأفق', 'فلل Signature وفنادق شقق'],
    description_fr:
      'L’île emblème de Dubaï : fronds de villas Signature, plages privées et vue sur la skyline — l’actif patrimonial le plus convoité du Golfe.',
    description_en:
      'Dubai’s emblematic island: Signature villa fronds, private beaches and skyline views — the Gulf’s most coveted wealth asset.',
    description_ar:
    'الجزيرة الرمزية لدبي: فروع فلل Signature، شواطئ خاصة وإطلالة على الأفق — أكثر الأصول العقارية تنافسًا في الخليج.',
    lat: 25.112,
    lng: 55.139
  },
  {
    id: 'n9',
    slug: 'downtown-dubai',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Downtown Dubai',
    name_en: 'Downtown Dubai',
    name_ar: 'وسط مدينة دبي',
    avg_price: 2950,
    price_unit: 'aed_sqft',
    avg_yield: 5.3,
    highlights_fr: ['Burj Khalifa & Dubai Mall', 'Fontaines de Dubaï', 'Investissement locatif sécurisé', 'Locataires internationaux'],
    highlights_en: ['Burj Khalifa & Dubai Mall', 'Dubai Fountains', 'Secure rental investment', 'International tenants'],
    highlights_ar: ['برج خليفة ودبي مول', 'نوافير دبي', 'استثمار إيجاري آمن', 'مستأجرون دوليون'],
    description_fr:
      'Le centre battant de Dubaï : pieds de Burj Khalifa, boutiques mondiales et le rendement locatif le plus stable de la ville.',
    description_en:
      'Dubai’s beating center: at the foot of Burj Khalifa, global retail and the city’s most stable rental yield.',
    description_ar:
    'قلب دبي النابض: عند سفح برج خليفة، تجارة عالمية وأعلى عائد إيجاري استقرارًا في المدينة.',
    lat: 25.197,
    lng: 55.274
  },
  {
    id: 'n10',
    slug: 'dubai-hills',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Dubai Hills Estate',
    name_en: 'Dubai Hills Estate',
    name_ar: 'دبي هيلز',
    avg_price: 2380,
    price_unit: 'aed_sqft',
    avg_yield: 5.0,
    highlights_fr: ['Golf 18 trous', 'Dubai Hills Mall', 'Parcs & écoles', 'La destination famille de Dubaï'],
    highlights_en: ['18-hole golf', 'Dubai Hills Mall', 'Parks & schools', 'Dubai’s family destination'],
    highlights_ar: ['ملعب غولف 18 حفرة', 'دبي هيلز مول', 'حدائق ومدارس', 'الوجهة العائلية في دبي'],
    description_fr:
      'Le master-plan familial de Dubaï : villas autour d’un golf, écoles internationales et parc central — la plus forte croissance des quartiers établis.',
    description_en:
      'Dubai’s family master-plan: villas around a golf course, international schools and a central park — the strongest growth among established districts.',
    description_ar:
    'المخطط العائلي لدبي: فلل حول ملعب غولف ومدارس دولية وحديقة مركزية — أقوى نمو بين الأحياء الراسخة.',
    lat: 25.108,
    lng: 55.246
  },
  {
    id: 'n11',
    slug: 'dubai-marina',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Dubai Marina',
    name_en: 'Dubai Marina',
    name_ar: 'مرسى دبي',
    avg_price: 2050,
    price_unit: 'aed_sqft',
    avg_yield: 6.1,
    highlights_fr: ['Promenade du front de mer', 'Yachts & marina', 'Vie nocturne', 'Rendements locatifs leaders'],
    highlights_en: ['Waterfront promenade', 'Yachts & marina', 'Nightlife', 'Leading rental yields'],
    highlights_ar: ['كورنيش بحري', 'يخوت ومرسى', 'حياة ليلية', 'أعلى العوائد الإيجارية'],
    description_fr:
      'Le front de mer vertical de Dubaï : tours sur la marina, promenade et les rendements locatifs les plus élevés des quartiers établis.',
    description_en:
      'Dubai’s vertical seafront: towers over the marina, promenade and the highest rental yields of the established districts.',
    description_ar:
    'الواجهة البحرية العمودية لدبي: أبراج فوق المرسى وكورنيش وأعلى العوائد الإيجارية بين الأحياء الراسخة.',
    lat: 25.08,
    lng: 55.14
  },
  {
    id: 'n12',
    slug: 'creek-harbour',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Dubai Creek Harbour',
    name_en: 'Dubai Creek Harbour',
    name_ar: 'خور دبي',
    avg_price: 1880,
    price_unit: 'aed_sqft',
    avg_yield: 5.8,
    highlights_fr: ['Futur centre-ville de Dubaï', 'Réserve naturelle des flamants', 'Creek Tower', 'Forte plus-value attendue'],
    highlights_en: ['Dubai’s future downtown', 'Flamingo nature reserve', 'Creek Tower', 'Strong expected appreciation'],
    highlights_ar: ['وسط مدينة دبي المستقبلي', 'محمية طيور الفلامنغو', 'برج الخور', 'ارتفاع قوي متوقع في القيمة'],
    description_fr:
      'Le nouveau centre-ville en devenir : tour Creek, réserve des flamants roses et le plus fort potentiel d’appréciation à 5 ans selon les analyses DLD.',
    description_en:
      'The downtown in the making: Creek Tower, flamingo reserve and the strongest 5-year appreciation potential according to DLD analyses.',
    description_ar:
    'وسط المدينة قيد التشكل: برج الخور، محمية الفلامنغو وأقوى إمكانات ارتفاع في القيمة على 5 سنوات وفق تحليلات DLD.',
    lat: 25.205,
    lng: 55.348
  },
  {
    id: 'n13',
    slug: 'business-bay',
    city: 'dubai',
    city_label_fr: 'Dubaï',
    city_label_en: 'Dubai',
    city_label_ar: 'دبي',
    country: 'AE',
    name_fr: 'Business Bay',
    name_en: 'Business Bay',
    name_ar: 'الخليج التجاري',
    avg_price: 2150,
    price_unit: 'aed_sqft',
    avg_yield: 5.5,
    highlights_fr: ['Canal de Dubaï', 'Cœur des affaires', 'Penthouses d’exception', 'Location corporate'],
    highlights_en: ['Dubai Canal', 'Business heart', 'Exceptional penthouses', 'Corporate rentals'],
    highlights_ar: ['قناة دبي', 'قلب الأعمال', 'بنتهاوسات استثنائية', 'إيجارات للشركات'],
    description_fr:
      'Le quartier d’affaires le bord du canal : bureaux, penthouses d’exception et locataires corporate solvables toute l’année.',
    description_en:
      'The canal-side business district: offices, exceptional penthouses and solvent corporate tenants year-round.',
    description_ar:
    'حي الأعمال على ضفاف القناة: مكاتب وبنتهاوسات استثنائية ومستأجرو شركات مقتدرون طوال السنة.',
    lat: 25.185,
    lng: 55.267
  }
];
