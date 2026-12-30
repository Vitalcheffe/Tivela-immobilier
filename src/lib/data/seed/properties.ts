import type { Property } from '../../types';

// Programmes & biens de démonstration — remplaçables depuis la table `properties`.
// Aucun chiffre contractuel : prix indicatifs, rendements estimés, plans de paiement types.
export const properties: Property[] = [
  {
    id: 'p1',
    slug: 'anfa-celeste',
    developer_id: 'd1',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Résidence Anfa Céleste',
    title_en: 'Anfa Céleste Residence',
    title_ar: 'إقامة أنفا سيليست',
    description_fr:
      'Résidence de 48 appartements traversants signée par un atelier d’architecture casablancais : béton chaud, travertin, jardins suspendus et conciergerie permanente. Les grandes surfaces orientées plein sud surplombent le golf urbain.',
    description_en:
      'A 48-unit residence of through-apartments designed by a Casablanca architecture studio: warm concrete, travertine, hanging gardens and permanent concierge. The large south-facing surfaces overlook the urban golf.',
    description_ar:
      'مجمع من 48 شقة متقاطعة صممها مكتب معماري من الدار البيضاء: خرسانة دافئة وحجر ترافرتين وحدائق معلقة وخدمة كونسيرج دائمة. الواجهات الكبرى الجنوبية تطل على ملعب الغولف الحضري.',
    city: 'casablanca',
    neighborhood_slug: 'anfa-prestige',
    base_price: 4900000,
    currency: 'MAD',
    surface_min: 118,
    surface_max: 165,
    bedrooms_min: 3,
    bedrooms_max: 4,
    delivery: 'T4 2027',
    estimated_yield: 4.3,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 20 },
      { label_fr: 'Avancement construction', label_en: 'Construction milestones', label_ar: 'مراحل البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-lumen.jpg', alt_fr: 'Perspective architecturale — façade travertin', alt_en: 'Architectural perspective — travertine facade', alt_ar: 'منظور معماري — واجهة ترافرتين' },
      { kind: 'photo', src: '/media/editorial/interior-luxe.webp', alt_fr: 'Salon double hauteur, lumière sud', alt_en: 'Double-height living, southern light', alt_ar: 'صالة بارتفاع مزدوج، ضوء جنوبي' },
      { kind: 'photo', src: '/media/editorial/villa-horizon.webp', alt_fr: 'Jardins suspendus sur le golf', alt_en: 'Hanging gardens over the golf', alt_ar: 'حدائق معلقة فوق الغولف' },
      { kind: 'photo', src: '/media/editorial/interior-lounge.jpg', alt_fr: 'Piscine et solarium', alt_en: 'Pool and solarium', alt_ar: 'المسبح والسولاريوم' }
    ],
    tags_fr: ['Conciergerie', 'Vue golf', 'Traversant', 'Jardins suspendus'],
    tags_en: ['Concierge', 'Golf view', 'Through-unit', 'Hanging gardens'],
    tags_ar: ['كونسيرج', 'إطلالة على الغولف', 'شقة متقاطعة', 'حدائق معلقة'],
    lat: 33.585,
    lng: -7.638,
    featured: true,
    is_demo: true
  },
  {
    id: 'p2',
    slug: 'les-cedres-bouskoura',
    developer_id: 'd1',
    category: 'villa',
    status: 'off_plan',
    title_fr: 'Villas Les Cèdres — Bouskoura Golf',
    title_en: 'Les Cèdres Villas — Bouskoura Golf',
    title_ar: 'فلل الأرز — بوسكورة جولف',
    description_fr:
      '42 villas contemporaines posées entre les cèdres du golf : volumes horizontaux, pierre calcaire, piscine à débordement et patio planté. Une adresse familiale à quinze minutes de Casa Anfa.',
    description_en:
      '42 contemporary villas set among the golf course cedars: horizontal volumes, limestone, infinity pool and planted patio. A family address fifteen minutes from Casa Anfa.',
    description_ar:
      '42 فيلا عصرية بين أشجار أرز ملعب الغولف: كتل أفقية وحجر جيري ومسبح لا نهائي وفناء مزروع. عنوان عائلي على بعد ربع ساعة من أنفا.',
    city: 'casablanca',
    neighborhood_slug: 'bouskoura-golf',
    base_price: 8900000,
    currency: 'MAD',
    surface_min: 320,
    surface_max: 450,
    bedrooms_min: 4,
    bedrooms_max: 5,
    delivery: '2028',
    estimated_yield: 4.9,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 25 },
      { label_fr: 'Avancement construction', label_en: 'Construction milestones', label_ar: 'مراحل البناء', pct: 45 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/hero-villa.jpg', alt_fr: 'Villa à débordement, crépuscule', alt_en: 'Infinity-pool villa at dusk', alt_ar: 'فيلا بمسبح لا نهائي عند الغسق' },
      { kind: 'photo', src: '/media/editorial/interior-kitchen-luxe.jpg', alt_fr: 'Patio planté', alt_en: 'Planted patio', alt_ar: 'فناء مزروع' },
      { kind: 'photo', src: '/media/editorial/villa-white-deck.jpg', alt_fr: 'Séjour double hauteur', alt_en: 'Double-height lounge', alt_ar: 'غرفة معيشة بارتفاع مزدوج' },
      { kind: 'photo', src: '/media/editorial/interior-lounge.jpg', alt_fr: 'Allée de cèdres', alt_en: 'Cedar lane', alt_ar: 'درب الأرز' }
    ],
    tags_fr: ['Piscine à débordement', 'Terrain 700 m²+', 'Golf', 'Domotique'],
    tags_en: ['Infinity pool', '700 m²+ plot', 'Golf', 'Smart home'],
    tags_ar: ['مسبح لا نهائي', 'قطعة 700+ م²', 'غولف', 'منزل ذكي'],
    lat: 33.471,
    lng: -7.673,
    featured: true,
    is_demo: true
  },
  {
    id: 'p3',
    slug: 'ocean-terraces-dar-bouazza',
    developer_id: 'd1',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Ocean Terraces — Dar Bouazza',
    title_en: 'Ocean Terraces — Dar Bouazza',
    title_ar: 'أوشن تيراس — دار بوعزة',
    description_fr:
      'Trois barres basses épousant la falaise d’Ain Diab extension : appartements vue mer systématique, terrasses profondes, accès direct au sentier côtier. La clientèle MRE y retrouve le goût du littoral casablancais.',
    description_en:
      'Three low bars following the cliff line: systematically sea-view apartments, deep terraces, direct access to the coastal path. The MRE clientele finds here the taste of the Casablanca coastline.',
    description_ar:
      'ثلاث كتل منخفضة تحتضن منحدر الساحل: شقق بإطلالة بحرية دائمة وشرفات عميقة ومدخل مباشر إلى الممر الساحلي. يجد مغاربة العالم هنا طعم ساحل الدار البيضاء.',
    city: 'casablanca',
    neighborhood_slug: 'dar-bouazza-ocean',
    base_price: 2950000,
    currency: 'MAD',
    surface_min: 88,
    surface_max: 126,
    bedrooms_min: 2,
    bedrooms_max: 3,
    delivery: '2027',
    estimated_yield: 5.2,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 20 },
      { label_fr: 'Avancement construction', label_en: 'Construction milestones', label_ar: 'مراحل البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-black-day.jpg', alt_fr: 'Barres basses sur la falaise', alt_en: 'Low bars on the cliff', alt_ar: 'كتل منخفضة على المنحدر' },
      { kind: 'photo', src: '/media/editorial/morocco-riad.webp', alt_fr: 'Terrasse vue océan', alt_en: 'Ocean-view terrace', alt_ar: 'شرفة بإطلالة على المحيط' },
      { kind: 'photo', src: '/media/editorial/villa-pool-deck.webp', alt_fr: 'Sentier côtier', alt_en: 'Coastal path', alt_ar: 'الممر الساحلي' },
      { kind: 'photo', src: '/media/editorial/interior-bath.jpg', alt_fr: 'Crépuscule atlantique', alt_en: 'Atlantic dusk', alt_ar: 'غسق الأطلسي' }
    ],
    tags_fr: ['Vue mer', 'Terrasses profondes', 'Accès plage', 'Faible densité'],
    tags_en: ['Sea view', 'Deep terraces', 'Beach access', 'Low density'],
    tags_ar: ['إطلالة بحرية', 'شرفات عميقة', 'مدخل للشاطئ', 'كثافة منخفضة'],
    lat: 33.536,
    lng: -7.789,
    featured: false,
    is_demo: true
  },
  {
    id: 'p4',
    slug: 'amelkis-edge-palmeraie',
    developer_id: 'd2',
    category: 'villa',
    status: 'under_construction',
    title_fr: 'Villas Amelkis Edge — Palmeraie',
    title_en: 'Amelkis Edge Villas — Palmeraie',
    title_ar: 'فلل أميلكيس إيدج — النخيل',
    description_fr:
      'Domaine clos de 18 villas contemporaaines marocaines : murs de pisé relookés, patios plantés, pools chauffées et services hôteliers à la carte. À cinq minutes des golfs de la Palmeraie.',
    description_en:
      'A gated estate of 18 contemporary Moroccan villas: reinterpret earthen walls, planted patios, heated pools and à-la-carte hotel services. Five minutes from the Palmeraie golf courses.',
    description_ar:
      'مجمع مسور من 18 فيلا مغربية عصرية: جدران طينية بروح جديدة، أفنية مزروعة، مسابح مدفأة وخدمات فندقية عند الطلب. على بعد خمس دقائق من ملاعب غولف النخيل.',
    city: 'marrakech',
    neighborhood_slug: 'palmeraie',
    base_price: 12500000,
    currency: 'MAD',
    surface_min: 420,
    surface_max: 580,
    bedrooms_min: 5,
    bedrooms_max: 6,
    delivery: 'T2 2027',
    estimated_yield: 5.6,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 30 },
      { label_fr: 'Avancement construction', label_en: 'Construction milestones', label_ar: 'مراحل البناء', pct: 40 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-horizon.webp', alt_fr: 'Villa contempodaine et patio', alt_en: 'Contemporary villa and patio', alt_ar: 'فيلا عصرية وفناء' },
      { kind: 'photo', src: '/media/editorial/morocco-palmeraie.jpg', alt_fr: 'Bassin à réflexion au crépuscule', alt_en: 'Reflection pool at dusk', alt_ar: 'حوض انعكاس عند الغسق' },
      { kind: 'photo', src: '/media/editorial/villa-dusk.jpg', alt_fr: 'Palmiers centenaires', alt_en: 'Century-old palms', alt_ar: 'نخيل معمّر' },
      { kind: 'photo', src: '/media/editorial/interior-pool-view.jpg', alt_fr: 'Terasse et vue Atlas', alt_en: 'Terrace and Atlas view', alt_ar: 'شرفة وإطلالة على الأطلس' }
    ],
    tags_fr: ['Location saisonnière', 'Services hôteliers', 'Domaine clos', 'Piscine chauffée'],
    tags_en: ['Seasonal rental', 'Hotel services', 'Gated estate', 'Heated pool'],
    tags_ar: ['إيجار موسمي', 'خدمات فندقية', 'مجمع مسور', 'مسبح مدفأ'],
    lat: 31.641,
    lng: -7.981,
    featured: true,
    is_demo: true
  },
  {
    id: 'p5',
    slug: 'malabata-bay-penthouse',
    developer_id: 'd3',
    category: 'penthouse',
    status: 'off_plan',
    title_fr: 'Malabata Bay — Penthouse du Détroit',
    title_en: 'Malabata Bay — Strait Penthouse',
    title_ar: 'مالاباطا باي — بنتهاوس المضيق',
    description_fr:
      'Penthouses duplex en dernière livrée de la baie : 270° sur le détroit de Gibraltar, terrasses en cascade et finitions laiton & travertin. Le spot des Européens qui veulent l’Afrique du Nord avec l’Espagne en vis-à-vis.',
    description_en:
      'Duplex penthouses in the bay’s final release: 270° over the Strait of Gibraltar, cascading terraces and brass & travertine finishes. The pick of Europeans who want North Africa with Spain in sight.',
    description_ar:
      'بنتهاوس دوبلكس في الدفعة الأخيرة من الخليج: 270 درجة على مضيق جبل طارق، شرفات متدرجة وتشطيبات من النحاس والترافرتين. خيار الأوروبيين الراغبين في شمال إفريقيا مع إسبانيا في الأفق.',
    city: 'tanger',
    neighborhood_slug: 'malabata',
    base_price: 6400000,
    currency: 'MAD',
    surface_min: 210,
    surface_max: 280,
    bedrooms_min: 3,
    bedrooms_max: 4,
    delivery: '2028',
    estimated_yield: 5.2,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 20 },
      { label_fr: 'Avancement construction', label_en: 'Construction milestones', label_ar: 'مراحل البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-pool-white.jpg', alt_fr: 'Penthouse sur la baie', alt_en: 'Penthouse over the bay', alt_ar: 'بنتهاوس فوق الخليج' },
      { kind: 'photo', src: '/media/editorial/villa-timber-garden.webp', alt_fr: 'Terrasse en cascade', alt_en: 'Cascading terrace', alt_ar: 'شرفة متدرجة' },
      { kind: 'photo', src: '/media/editorial/villa-pool-terrace.webp', alt_fr: 'Vue détroit de Gibraltar', alt_en: 'Strait of Gibraltar view', alt_ar: 'إطلالة على المضيق' },
      { kind: 'photo', src: '/media/editorial/interior-open-plan.jpg', alt_fr: 'Intérieur travertin', alt_en: 'Travertine interior', alt_ar: 'داخل ترافرتين' }
    ],
    tags_fr: ['Vue 270°', 'Duplex', 'Dernier étage', 'Ligne d’Espagne'],
    tags_en: ['270° view', 'Duplex', 'Top floor', 'Spain coastline in sight'],
    tags_ar: ['إطلالة 270°', 'دوبلكس', 'الطابق الأخير', 'ساحل إسبانيا في الأفق'],
    lat: 35.777,
    lng: -5.786,
    featured: false,
    is_demo: true
  },
  {
    id: 'p6',
    slug: 'terrain-golf-bouskoura',
    developer_id: 'd1',
    category: 'terrain',
    status: 'ready',
    title_fr: 'Terrain prime — Lisière du golf de Bouskoura',
    title_en: 'Prime plot — Edge of Bouskoura golf',
    title_ar: 'أرض فاخرة — على حافة غولف بوسكورة',
    description_fr:
      'Parcelle viabilisée de 2 800 m² en seconde ligne de golf, COS maîtrisé, destinée à une villa d’architecte. Les dernières parcelles de cette taille sur le lotissement.',
    description_en:
      'A serviced 2,800 m² plot on the golf’s second line, controlled FAR, destined for an architect-designed villa. The last plots of this size in the estate.',
    description_ar:
      'قطعة مجهزة بمساحة 2800 م² على الخط الثاني للغولف، نسبة بناء مضبوطة، مخصصة لفيلا بتصميم معماري. آخر القطع بهذا الحجم في المجمع.',
    city: 'casablanca',
    neighborhood_slug: 'bouskoura-golf',
    base_price: 5200000,
    currency: 'MAD',
    surface_min: 2800,
    surface_max: 2800,
    bedrooms_min: null,
    bedrooms_max: null,
    delivery: 'Libre à bâtir',
    estimated_yield: 4.6,
    payment_plan: [
      { label_fr: 'Compromis', label_en: 'Agreement', label_ar: 'الوعد', pct: 10 },
      { label_fr: 'À la signature définitive', label_en: 'At final deed', label_ar: 'عند التوقيع النهائي', pct: 90 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-glass-dusk.jpg', alt_fr: 'Parcelle sur le golf', alt_en: 'Plot by the golf', alt_ar: 'قطعة على الغولف' },
      { kind: 'photo', src: '/media/editorial/interior-kitchen-oak.jpg', alt_fr: 'Environnement cèdres', alt_en: 'Cedar surroundings', alt_ar: 'محيط أشجار الأرز' },
      { kind: 'photo', src: '/media/editorial/villa-white-deck.jpg', alt_fr: 'Plan de masse', alt_en: 'Site plan', alt_ar: 'المخطط العام' }
    ],
    tags_fr: ['2 800 m²', 'Viabilisé', 'Seconde ligne golf', 'COS 0.35'],
    tags_en: ['2,800 m²', 'Serviced', 'Golf second line', 'FAR 0.35'],
    tags_ar: ['2800 م²', 'مجهزة', 'الخط الثاني للغولف', 'نسبة بناء 0.35'],
    lat: 33.466,
    lng: -7.681,
    featured: false,
    is_demo: true
  },
  {
    id: 'p7',
    slug: 'palm-signature-frond',
    developer_id: 'd5',
    category: 'villa',
    status: 'exception',
    title_fr: 'Signature Villa — Frond ouest, Palm Jumeirah',
    title_en: 'Signature Villa — West frond, Palm Jumeirah',
    title_ar: 'فيلا Signature — الفرع الغربي، نخيل جميرا',
    description_fr:
      'Villa Signature rénovée par un studio londonien : 6 chambres, plage privée de 40 mètres, spa et salle de cinéma. L’actif patrimonial absolu sur la plus célèbre île du monde.',
    description_en:
      'A Signature Villa redesigned by a London studio: 6 bedrooms, 40-meter private beach, spa and cinema room. The absolute wealth asset on the world’s most famous island.',
    description_ar:
      'فيلا Signature أعاد تصميمها مكتب لندني: 6 غرف، شاطئ خاص بطول 40 مترًا، سبا وقاعة سينما. الأصل العقاري المطلق على أشهر جزيرة في العالم.',
    city: 'dubai',
    neighborhood_slug: 'palm-jumeirah',
    base_price: 42000000,
    currency: 'AED',
    surface_min: 620,
    surface_max: 620,
    bedrooms_min: 6,
    bedrooms_max: 6,
    delivery: 'Disponible',
    estimated_yield: 4.2,
    payment_plan: [
      { label_fr: 'À la signature', label_en: 'At signing', label_ar: 'عند التوقيع', pct: 10 },
      { label_fr: 'Sous 30 jours', label_en: 'Within 30 days', label_ar: 'خلال 30 يومًا', pct: 90 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-pool-modern.jpg', alt_fr: 'Villa contemporaine et piscine', alt_en: 'Contemporary villa and pool', alt_ar: 'فيلا معاصرة ومسبح' },
      { kind: 'photo', src: '/media/editorial/interior-living-real.jpg', alt_fr: 'Séjour ouvert sur la terrasse', alt_en: 'Living room opening onto the terrace', alt_ar: 'صالة مفتوحة على الشرفة' },
      { kind: 'photo', src: '/media/editorial/villa-terrace-white.jpg', alt_fr: 'Terrasse et bassin', alt_en: 'Terrace and pool', alt_ar: 'شرفة ومسبح' },
      { kind: 'photo', src: '/media/editorial/dubai-aerial.webp', alt_fr: 'Vue aérienne de Palm Jumeirah', alt_en: 'Aerial view of Palm Jumeirah', alt_ar: 'منظر جوي لنخلة جميرا' }
    ],
    tags_fr: ['Plage privée', 'Skyline view', 'Spa & cinéma', 'Signature'],
    tags_en: ['Private beach', 'Skyline view', 'Spa & cinema', 'Signature'],
    tags_ar: ['شاطئ خاص', 'إطلالة على الأفق', 'سبا وسينما', 'Signature'],
    lat: 25.116,
    lng: 55.133,
    featured: true,
    is_demo: true
  },
  {
    id: 'p8',
    slug: 'palm-gateway-sky',
    developer_id: 'd5',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Sky Residences — Palm Gateway',
    title_en: 'Sky Residences — Palm Gateway',
    title_ar: 'سكاي ريزيدنسز — بوابة النخيل',
    description_fr:
      'Dernière tour résidentielle à l’entrée du tronc : résidences vue skyline ou vue Golfe, finitions bord de mer, beach club privatif et service de limousine vers Atlantis.',
    description_en:
      'The final residential tower at the trunk’s entrance: skyline or Gulf-view residences, seaside finishes, private beach club and limousine service to Atlantis.',
    description_ar:
      'البرج السكني الأخير عند مدخل الجذع: وحدات بإطلالة على الأفق أو الخليج، تشطيبات بحرية، نادي شاطئ خاص وخدمة ليموزين إلى أتلانتس.',
    city: 'dubai',
    neighborhood_slug: 'palm-jumeirah',
    base_price: 6200000,
    currency: 'AED',
    surface_min: 145,
    surface_max: 215,
    bedrooms_min: 2,
    bedrooms_max: 3,
    delivery: '2028',
    estimated_yield: 4.8,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 10 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'خلال البناء', pct: 60 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-white-pool.jpg', alt_fr: 'Tour à l’entrée du Palm', alt_en: 'Tower at the Palm entrance', alt_ar: 'البرج عند مدخل النخيل' },
      { kind: 'photo', src: '/media/editorial/interior-open-plan.jpg', alt_fr: 'Résidence vue skyline', alt_en: 'Skyline-view residence', alt_ar: 'وحدة بإطلالة على الأفق' },
      { kind: 'photo', src: '/media/editorial/villa-pool-white.jpg', alt_fr: 'Beach club privatif', alt_en: 'Private beach club', alt_ar: 'نادي شاطئ خاص' },
      { kind: 'photo', src: '/media/editorial/interior-living-white.jpg', alt_fr: 'Piscine suspendue', alt_en: 'Suspended pool', alt_ar: 'مسبح معلق' }
    ],
    tags_fr: ['Vue Golfe', 'Beach club', 'Conciergerie', 'Off-plan'],
    tags_en: ['Gulf view', 'Beach club', 'Concierge', 'Off-plan'],
    tags_ar: ['إطلالة على الخليج', 'نادي شاطئ', 'كونسيرج', 'قيد الإنشاء'],
    lat: 25.105,
    lng: 55.142,
    featured: false,
    is_demo: true
  },
  {
    id: 'p9',
    slug: 'burj-vista-sky',
    developer_id: 'd4',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Burj Vista Sky — Downtown',
    title_en: 'Burj Vista Sky — Downtown',
    title_ar: 'برج فيستا سكاي — وسط المدينة',
    description_fr:
      'Résidences vitrées à deux rues du Burj Khalifa : plan de paiement 40/60, gestion locatoire intégrée et locataires corporate toute l’année. L’investissement locatif le plus liquide de Dubaï.',
    description_en:
      'Glass residences two streets from Burj Khalifa: 40/60 payment plan, integrated rental management and corporate tenants year-round. Dubai’s most liquid rental investment.',
    description_ar:
      'وحدات زجاجية على بعد شارعين من برج خليفة: خطة دفع 40/60، إدارة إيجارية متكاملة ومستأجرو شركات طوال السنة. أكثر الاستثمارات الإيجارية سيولة في دبي.',
    city: 'dubai',
    neighborhood_slug: 'downtown-dubai',
    base_price: 3850000,
    currency: 'AED',
    surface_min: 95,
    surface_max: 175,
    bedrooms_min: 1,
    bedrooms_max: 3,
    delivery: '2027',
    estimated_yield: 5.4,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 10 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'خلال البناء', pct: 30 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 60 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/dubai-marina.jpg', alt_fr: 'Skyline de Downtown Dubaï', alt_en: 'Downtown Dubai skyline', alt_ar: 'أفق وسط مدينة دبي' },
      { kind: 'photo', src: '/media/editorial/penthouse-suite.jpg', alt_fr: 'Séjour ouvert', alt_en: 'Open living space', alt_ar: 'صالة مفتوحة' },
      { kind: 'photo', src: '/media/editorial/interior-living-real.jpg', alt_fr: 'Intérieur lumineux', alt_en: 'Bright interior', alt_ar: 'داخل مضيء' },
      { kind: 'photo', src: '/media/editorial/dubai-skyline.jpg', alt_fr: 'Tours du centre', alt_en: 'Downtown towers', alt_ar: 'أبراج وسط المدينة' }
    ],
    tags_fr: ['Plan 40/60', 'Gestion locative', 'Vue fontaines', 'Centre-ville'],
    tags_en: ['40/60 plan', 'Rental management', 'Fountains view', 'Downtown'],
    tags_ar: ['خطة 40/60', 'إدارة إيجارية', 'إطلالة على النوافير', 'وسط المدينة'],
    lat: 25.194,
    lng: 55.277,
    featured: true,
    is_demo: true
  },
  {
    id: 'p10',
    slug: 'hills-golf-villas',
    developer_id: 'd6',
    category: 'villa',
    status: 'off_plan',
    title_fr: 'Golf View Villas — Dubai Hills',
    title_en: 'Golf View Villas — Dubai Hills',
    title_ar: 'فلل غولف فيو — دبي هيلز',
    description_fr:
      'Villas contemporaines sur le fairway : 4 à 5 chambres, cuisine extérieure, paysagisme signé et écoles internationales à vélo. La destination familive la plus demandée de Dubaï.',
    description_en:
      'Contemporary villas on the fairway: 4 to 5 bedrooms, outdoor kitchen, signature landscaping and international schools within cycling distance. Dubai’s most in-demand family destination.',
    description_ar:
      'فلل عصرية على المضرب: 4 إلى 5 غرف، مطبخ خارجي، تنسيق حدائق بلمسة معمارية ومدارس دولية على مسافة ركوب الدراجة. الوجهة العائلية الأكثر طلبًا في دبي.',
    city: 'dubai',
    neighborhood_slug: 'dubai-hills',
    base_price: 9800000,
    currency: 'AED',
    surface_min: 380,
    surface_max: 470,
    bedrooms_min: 4,
    bedrooms_max: 5,
    delivery: '2028',
    estimated_yield: 5.1,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 20 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'خلال البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 30 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-horizon.webp', alt_fr: 'Villa contemporaine et terrasse', alt_en: 'Contemporary villa and terrace', alt_ar: 'فيلا معاصرة وشرفة' },
      { kind: 'photo', src: '/media/editorial/interior-living-real.jpg', alt_fr: 'Séjour ouvert', alt_en: 'Open living room', alt_ar: 'صالة مفتوحة' },
      { kind: 'photo', src: '/media/editorial/villa-pool-white.jpg', alt_fr: 'Façade et jardin', alt_en: 'Facade and garden', alt_ar: 'واجهة وحديقة' },
      { kind: 'photo', src: '/media/editorial/villa-terrace-white.jpg', alt_fr: 'Piscine familiale', alt_en: 'Family pool', alt_ar: 'مسبح عائلي' }
    ],
    tags_fr: ['Vue golf', 'Quartier famille', 'Écoles à vélo', 'Club house'],
    tags_en: ['Golf view', 'Family district', 'Cycling to schools', 'Club house'],
    tags_ar: ['إطلالة على الغولف', 'حي عائلي', 'المدارس على الأقدام', 'نادي'],
    lat: 25.112,
    lng: 55.251,
    featured: false,
    is_demo: true
  },
  {
    id: 'p11',
    slug: 'marina-quays-west',
    developer_id: 'd5',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Marina Quays West',
    title_en: 'Marina Quays West',
    title_ar: 'مارينا كيز ويست',
    description_fr:
      'Appartements sur le quai ouest de la marina : rendements bruts de 6%+, short-let autorisé, et la promenade en bas de l’immeuble. Le point d’entrée des investisseurs qui visent le cash-flow.',
    description_en:
      'Apartments on the marina’s western quay: 6%+ gross yields, short-let allowed, and the promenade at the foot of the building. The entry point for cash-flow investors.',
    description_ar:
      'شقق على الرصيف الغربي للمرسى: عوائد إجمالية فوق 6%، إيجار قصير مسموح، والكورنيش أسفل المبنى. نقطة دخول المستثمرين الباحثين عن التدفق النقدي.',
    city: 'dubai',
    neighborhood_slug: 'dubai-marina',
    base_price: 2350000,
    currency: 'AED',
    surface_min: 82,
    surface_max: 128,
    bedrooms_min: 1,
    bedrooms_max: 2,
    delivery: '2027',
    estimated_yield: 6.2,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 10 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'خلال البناء', pct: 40 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 50 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-white-pool.jpg', alt_fr: 'Tour sur la marina', alt_en: 'Tower over the marina', alt_ar: 'برج فوق المرسى' },
      { kind: 'photo', src: '/media/editorial/interior-open-plan.jpg', alt_fr: 'Quai et yachts', alt_en: 'Quay and yachts', alt_ar: 'الرصيف واليخوت' },
      { kind: 'photo', src: '/media/editorial/villa-pool-white.jpg', alt_fr: 'Studio vue promenade', alt_en: 'Promenade-view studio', alt_ar: 'استوديو بإطلالة على الكورنيش' },
      { kind: 'photo', src: '/media/editorial/interior-living-white.jpg', alt_fr: 'Crépuscule sur l’eau', alt_en: 'Dusk over water', alt_ar: 'الغسق فوق الماء' }
    ],
    tags_fr: ['Short-let', 'Rendement 6%+', 'Promenade', 'Entrée de gamme Dubaï'],
    tags_en: ['Short-let', '6%+ yield', 'Promenade', 'Dubai entry ticket'],
    tags_ar: ['إيجار قصير', 'عائد فوق 6%', 'كورنيش', 'بوابة دخول دبي'],
    lat: 25.078,
    lng: 55.136,
    featured: false,
    is_demo: true
  },
  {
    id: 'p12',
    slug: 'creek-rise-peak',
    developer_id: 'd4',
    category: 'off_plan',
    status: 'off_plan',
    title_fr: 'Creek Rise — Peak Towers',
    title_en: 'Creek Rise — Peak Towers',
    title_ar: 'كريك رايز — أبراج بيك',
    description_fr:
      'Le pari d’appréciation de Tivela à Dubaï : tours résidentielles du futur centre-ville, plan 60/40, et la réserve aux flamants pour seul voisin. Structure des prix encore à 30% sous Downtown.',
    description_en:
      'Tivela’s appreciation play in Dubai: residential towers of the future downtown, 60/40 plan, and the flamingo reserve as the only neighbor. Pricing still 30% below Downtown.',
    description_ar:
      'رهان Tivela على ارتفاع القيمة في دبي: أبراج سكنية في وسط المدينة المستقبلي، خطة 60/40، ومحمية الفلامنغو كجار وحيد. الأسعار لا تزال أقل بـ30% من وسط المدينة.',
    city: 'dubai',
    neighborhood_slug: 'creek-harbour',
    base_price: 2150000,
    currency: 'AED',
    surface_min: 88,
    surface_max: 152,
    bedrooms_min: 1,
    bedrooms_max: 3,
    delivery: '2028',
    estimated_yield: 5.9,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 10 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'خلال البناء', pct: 50 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 40 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/dubai-skyline.jpg', alt_fr: 'Tours sur le Creek', alt_en: 'Towers over the Creek', alt_ar: 'أبراج فوق الخور' },
      { kind: 'photo', src: '/media/editorial/villa-glass-dusk.jpg', alt_fr: 'Réserve des flamants', alt_en: 'Flamingo reserve', alt_ar: 'محمية الفلامنغو' },
      { kind: 'photo', src: '/media/editorial/dubai-aerial.webp', alt_fr: 'Vue aérienne de Dubaï', alt_en: 'Aerial view of Dubai', alt_ar: 'منظر جوي لدبي' },
      { kind: 'photo', src: '/media/editorial/interior-kitchen-oak.jpg', alt_fr: 'Boardwalk du canal', alt_en: 'Canal boardwalk', alt_ar: 'ممر القناة' }
    ],
    tags_fr: ['Plan 60/40', 'Plus-value', 'Nouveau centre', 'Nature'],
    tags_en: ['60/40 plan', 'Appreciation', 'New downtown', 'Nature'],
    tags_ar: ['خطة 60/40', 'ارتفاع القيمة', 'وسط جديد', 'طبيعة'],
    lat: 25.208,
    lng: 55.352,
    featured: false,
    is_demo: true
  },
  {
    id: 'p13',
    slug: 'bay-canal-penthouse',
    developer_id: 'd4',
    category: 'penthouse',
    status: 'off_plan',
    title_fr: 'Canal Front Penthouse — Business Bay',
    title_en: 'Canal Front Penthouse — Business Bay',
    title_ar: 'بنتهاوس واجهة القناة — الخليج التجاري',
    description_fr:
      'Penthouse d’angle de 420 m² sur le canal de Dubaï : double salon, salle à manger d’été, et la skyline du Burj en fond permanent. Livraison 2027, plan 50/50.',
    description_en:
      'A 420 m² corner penthouse on the Dubai canal: double lounge, summer dining room, and the Burj skyline as a permanent backdrop. 2027 handover, 50/50 plan.',
    description_ar:
      'بنتهاوس زاوي بمساحة 420 م² على قناة دبي: صالة مزدوجة، غرفة طعام صيفية، وأفق برج خليفة كخلفية دائمة. تسليم 2027، خطة 50/50.',
    city: 'dubai',
    neighborhood_slug: 'business-bay',
    base_price: 12800000,
    currency: 'AED',
    surface_min: 420,
    surface_max: 420,
    bedrooms_min: 4,
    bedrooms_max: 4,
    delivery: 'T2 2027',
    estimated_yield: 5.4,
    payment_plan: [
      { label_fr: 'À la réservation', label_en: 'On reservation', label_ar: 'عند الحجز', pct: 20 },
      { label_fr: 'Pendant la construction', label_en: 'During construction', label_ar: 'خلال البناء', pct: 30 },
      { label_fr: 'À la livraison', label_en: 'On handover', label_ar: 'عند التسليم', pct: 50 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/penthouse-suite.jpg', alt_fr: 'Penthouse, séjour et salle à manger', alt_en: 'Penthouse living and dining', alt_ar: 'بنتهاوس، صالة وغرفة طعام' },
      { kind: 'photo', src: '/media/editorial/interior-living-real.jpg', alt_fr: 'Double salon', alt_en: 'Double lounge', alt_ar: 'صالة مزدوجة' },
      { kind: 'photo', src: '/media/editorial/dubai-marina.jpg', alt_fr: 'Skyline de Dubaï', alt_en: 'Dubai skyline', alt_ar: 'أفق دبي' },
      { kind: 'photo', src: '/media/editorial/villa-terrace-white.jpg', alt_fr: 'Terrasse et bassin', alt_en: 'Terrace and pool', alt_ar: 'شرفة ومسبح' }
    ],
    tags_fr: ['Angle canal', '420 m²', 'Vue Burj', 'Plan 50/50'],
    tags_en: ['Canal corner', '420 m²', 'Burj view', '50/50 plan'],
    tags_ar: ['زاوية القناة', '420 م²', 'إطلالة البرج', 'خطة 50/50'],
    lat: 25.188,
    lng: 55.27,
    featured: true,
    is_demo: true
  },
  {
    id: 'p14',
    slug: 'anfa-garden-rent',
    developer_id: 'd1',
    category: 'penthouse',
    status: 'ready',
    listing_intent: 'rent',
    title_fr: 'Appartement meublé — Casa Anfa',
    title_en: 'Furnished apartment — Casa Anfa',
    title_ar: 'شقة مفروشة — أنفا',
    description_fr:
      'Appartement meublé de 3 chambres, résidence avec conciergerie, à dix minutes de Casablanca Finance City. Bail annuel, charges de copropriété indiquées à titre indicatif.',
    description_en:
      'Furnished 3-bedroom apartment in a concierge residence, ten minutes from Casablanca Finance City. Annual lease; service charges shown as indicative.',
    description_ar:
      'شقة مفروشة من 3 غرف في إقامة مع كونسيرج، على بعد عشر دقائق من المركز المالي للدار البيضاء. إيجار سنوي والمصاريف استرشادية.',
    city: 'casablanca',
    neighborhood_slug: 'anfa-prestige',
    base_price: 28000,
    currency: 'MAD',
    surface_min: 142,
    surface_max: 142,
    bedrooms_min: 3,
    bedrooms_max: 3,
    bathrooms_min: 2,
    bathrooms_max: 2,
    delivery: 'Disponible',
    estimated_yield: 4.3,
    payment_plan: [
      { label_fr: 'Caution', label_en: 'Deposit', label_ar: 'التأمين', pct: 16 },
      { label_fr: 'Premier mois', label_en: 'First month', label_ar: 'الشهر الأول', pct: 8 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/interior-living-white.jpg', alt_fr: 'Séjour lumineux', alt_en: 'Bright living room', alt_ar: 'صالة مضيئة' },
      { kind: 'photo', src: '/media/editorial/villa-black-day.jpg', alt_fr: 'Salon contemporain', alt_en: 'Contemporary lounge', alt_ar: 'صالة معاصرة' },
      { kind: 'photo', src: '/media/editorial/morocco-riad.webp', alt_fr: 'Résidence Casa Anfa', alt_en: 'Casa Anfa residence', alt_ar: 'إقامة أنفا' }
    ],
    tags_fr: ['Meublé', 'Bail annuel', 'Conciergerie'],
    tags_en: ['Furnished', 'Annual lease', 'Concierge'],
    tags_ar: ['مفروشة', 'إيجار سنوي', 'كونسيرج'],
    lat: 33.586,
    lng: -7.64,
    featured: false,
    is_demo: true
  },
  {
    id: 'p15',
    slug: 'marina-rent-view',
    developer_id: 'd5',
    category: 'off_plan',
    status: 'ready',
    listing_intent: 'rent',
    title_fr: 'Marina View — location annuelle',
    title_en: 'Marina View — annual rental',
    title_ar: 'مارينا فيو — إيجار سنوي',
    description_fr:
      '2 chambres vue marina, résidence livrée, bail annuel. Loyer mensuel indicatif, hors charges de service.',
    description_en:
      '2-bedroom marina-view residence, ready, annual lease. Indicative monthly rent, service charges excluded.',
    description_ar:
      'غرفتان بإطلالة على المرسى، جاهزة، إيجار سنوي. الإيجار الشهري استرشادي وغير شامل رسوم الخدمة.',
    city: 'dubai',
    neighborhood_slug: 'dubai-marina',
    base_price: 14500,
    currency: 'AED',
    surface_min: 108,
    surface_max: 108,
    bedrooms_min: 2,
    bedrooms_max: 2,
    bathrooms_min: 2,
    bathrooms_max: 2,
    delivery: 'Disponible',
    estimated_yield: 6.1,
    payment_plan: [
      { label_fr: 'Chèques / an', label_en: 'Cheques / year', label_ar: 'شيكات / سنة', pct: 100 }
    ],
    gallery: [
      { kind: 'photo', src: '/media/editorial/villa-white-pool.jpg', alt_fr: 'Dubai Marina', alt_en: 'Dubai Marina', alt_ar: 'مرسى دبي' },
      { kind: 'photo', src: '/media/editorial/interior-open-plan.jpg', alt_fr: 'Séjour vue marina', alt_en: 'Marina-view living', alt_ar: 'صالة بإطلالة على المرسى' },
      { kind: 'photo', src: '/media/editorial/villa-pool-white.jpg', alt_fr: 'Chambre principale', alt_en: 'Primary bedroom', alt_ar: 'غرفة النوم الرئيسية' }
    ],
    tags_fr: ['Vue marina', 'Bail annuel', 'Livré'],
    tags_en: ['Marina view', 'Annual lease', 'Ready'],
    tags_ar: ['إطلالة المرسى', 'إيجار سنوي', 'جاهز'],
    lat: 25.081,
    lng: 55.141,
    featured: false,
    is_demo: true
  }
];
