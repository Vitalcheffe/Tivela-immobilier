import { asDashLocale, type DashLocale } from './locale';

export interface AgentCopy {
  metaTitle: string;
  metaDescription: string;
  landingEyebrow: string;
  landingTitle: string;
  landingAccent: string;
  landingLead: string;
  landingCta: string;
  landingPreview: string;
  corridorTitle: string;
  corridorLead: string;
  corridor: { step: string; title: string; body: string }[];
  previewEyebrow: string;
  previewTitle: string;
  previewLead: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  closeTitle: string;
  closeLead: string;
  workspaceEyebrow: string;
  workspaceTitle: string;
  workspaceLead: string;
  demoBanner: string;
  nbaEyebrow: string;
  navToday: string;
  navRadar: string;
  navSplit: string;
  navMatch: string;
  routineTitle: string;
  routineLead: string;
  markDone: string;
  done: string;
  radarTitle: string;
  radarLead: string;
  allCities: string;
  marketAll: string;
  marketMa: string;
  marketAe: string;
  verified: string;
  pendingKyc: string;
  estimate: string;
  pitchCta: string;
  pitchCommission: string;
  pitchPlan: string;
  pitchSend: string;
  pitchSent: string;
  pitchDemo: string;
  pitchExists: string;
  pitchError: string;
  splitTitle: string;
  splitLead: string;
  price: string;
  rate: string;
  cobroker: string;
  keepTivela: string;
  keepAgency: string;
  gross: string;
  traditionalNet: string;
  tivelaNet: string;
  uplift: string;
  splitHint: string;
  matchTitle: string;
  matchLead: string;
  score: string;
  scriptLang: string;
  whatsapp: string;
  masked: string;
  unlocked: string;
  hours: string;
  waiting: string;
  openWorkspace: string;
  createAccount: string;
  monthlyNet: string;
  monthlyHint: string;
}

const FR: AgentCopy = {
  metaTitle: 'Espace agent indépendant — Tivela Immobilier',
  metaDescription:
    'Workspace agent Tivela : radar de mandats Maroc ↔ Émirats, split jusqu’à 88 % net, matching acheteurs et scripts WhatsApp trilingues.',
  landingEyebrow: 'Pour les agents indépendants',
  landingTitle: 'Votre journée de closing, déjà',
  landingAccent: 'tracée',
  landingLead:
    'Trois actions le matin. Un radar de mandats ouverts. Un split lisible face à l’agence classique. Un script WhatsApp dans la langue de l’acheteur. Le workspace construit le chemin, vous le parcourez.',
  landingCta: 'Ouvrir le workspace agent',
  landingPreview: 'Tester le radar en direct',
  corridorTitle: 'Du mandat ouvert à la visite confirmée',
  corridorLead: 'Le corridor agent tient en quatre stations. Chaque station a une sortie unique : l’action suivante.',
  corridor: [
    { step: '01', title: 'Routine du jour', body: 'Pitch, relance WhatsApp, confirmation de visite. Trois cartes, pas un CRM vide.' },
    { step: '02', title: 'Radar de mandats', body: 'Casablanca, Bouskoura, Marrakech, Rabat, Tanger, Agadir, Dubaï, Abu Dhabi, RAK, Charjah.' },
    { step: '03', title: 'Split personnel', body: 'Commission brute, retenue Tivela 12 %, co-broker éventuel. Comparé au 45 % d’une agence classique.' },
    { step: '04', title: 'Matching transfrontalier', body: 'Acheteurs scorés, script FR / EN / AR, numéro masqué tant que le mandat n’est pas verrouillé.' }
  ],
  previewEyebrow: 'Aperçu interactif',
  previewTitle: 'Le dashboard agent, cliquable avant inscription',
  previewLead: 'Filtrez une ville, calculez votre net, lancez un script WhatsApp. Les chiffres suivent vos réglages.',
  faqTitle: 'Questions d’agent',
  faq: [
    { q: 'Pourquoi 88 % et pas 90 % par défaut ?', a: 'Le plan agent indépendant retient 12 % plateforme. Le curseur monte jusqu’à 90 % si votre accord commercial le prévoit. La formule reste : prix × commission × keep × (1 − co-broker).' },
    { q: 'Le radar invente-t-il des mandats ?', a: 'Les cartes de démonstration reprennent les dossiers /vendre-express. Un pitch réel part vers /api/workspace/pitches ; sans session, il reste local.' },
    { q: 'Puis-je écrire à un acheteur avant le mandat ?', a: 'WhatsApp s’ouvre avec le script, sans numéro. Le téléphone n’apparaît qu’après verrouillage du mandat.' }
  ],
  closeTitle: 'Passez du radar au desk réel',
  closeLead: 'Créez l’accès agent indépendant, ou ouvrez le workspace de démonstration.',
  workspaceEyebrow: 'Workspace agent',
  workspaceTitle: 'Desk indépendant',
  workspaceLead: 'Maroc ↔ Émirats. Trois actions, un radar, un split, un matcher.',
  demoBanner: 'Mode démonstration — les pitches API non authentifiés restent locaux.',
  nbaEyebrow: 'Prochaine action',
  navToday: 'Aujourd’hui',
  navRadar: 'Radar',
  navSplit: 'Commission',
  navMatch: 'Matching',
  routineTitle: 'Routine de closing',
  routineLead: 'Trois actions, dans cet ordre. Cochez-les pour fermer la boucle du matin.',
  markDone: 'Marquer fait',
  done: 'Fait',
  radarTitle: 'Radar des mandats ouverts',
  radarLead: 'Filtrez le marché et la ville. Le Smart Estimate ancre votre proposition.',
  allCities: 'Toutes les villes',
  marketAll: 'Tous marchés',
  marketMa: 'Maroc',
  marketAe: 'Émirats',
  verified: 'Vendeur vérifié',
  pendingKyc: 'KYC en cours',
  estimate: 'Smart Estimate',
  pitchCta: 'Envoyer ma proposition de mandat',
  pitchCommission: 'Commission %',
  pitchPlan: 'Plan de commercialisation',
  pitchSend: 'Envoyer ma proposition de mandat',
  pitchSent: 'Proposition enregistrée.',
  pitchDemo: 'API non authentifiée — proposition conservée en démonstration.',
  pitchExists: 'Une proposition existe déjà pour ce mandat.',
  pitchError: 'Commission et plan (8 caractères min.) requis.',
  splitTitle: 'Commission et split',
  splitLead: 'Net agent après Tivela, comparé à une agence classique qui vous laisse 40–50 %.',
  price: 'Prix de vente',
  rate: 'Commission %',
  cobroker: 'Part co-broker',
  keepTivela: 'Keep Tivela (85–90 %)',
  keepAgency: 'Keep agence classique (40–50 %)',
  gross: 'Commission brute',
  traditionalNet: 'Net agence classique',
  tivelaNet: 'Net Tivela indépendant',
  uplift: 'Écart en votre faveur',
  splitHint: 'Net Tivela = prix × taux × keep × (1 − co-broker). Net classique = prix × taux × keep agence.',
  matchTitle: 'Matching acheteurs',
  matchLead: 'Chaque carte ouvre un script WhatsApp dans la langue choisie.',
  score: 'Score',
  scriptLang: 'Langue du script',
  whatsapp: 'Lancer WhatsApp',
  masked: 'PII masquée — mandat non verrouillé',
  unlocked: 'Mandat verrouillé — contact ouvert',
  hours: 'h',
  waiting: 'En attente',
  openWorkspace: 'Ouvrir le workspace complet',
  createAccount: 'Créer un accès agent',
  monthlyNet: 'Net mensuel projeté',
  monthlyHint: 'Closings × net Tivela sur le ticket saisi. Hypothèse de travail, pas une garantie.'
};

const EN: AgentCopy = {
  ...FR,
  metaTitle: 'Independent agent workspace — Tivela Immobilier',
  metaDescription:
    'Tivela agent workspace: Morocco ↔ UAE mandate radar, split up to 88% net, buyer matching and trilingual WhatsApp scripts.',
  landingEyebrow: 'For independent agents',
  landingTitle: 'Your closing day, already',
  landingAccent: 'drawn',
  landingLead:
    'Three morning actions. An open-mandate radar. A readable split versus a classic agency. A WhatsApp script in the buyer’s language. The workspace builds the path; you walk it.',
  landingCta: 'Open the agent workspace',
  landingPreview: 'Try the live radar',
  corridorTitle: 'From open mandate to confirmed viewing',
  corridorLead: 'The agent corridor has four stations. Each station has one exit: the next action.',
  corridor: [
    { step: '01', title: 'Daily routine', body: 'Pitch, WhatsApp follow-up, viewing confirmation. Three cards, not an empty CRM.' },
    { step: '02', title: 'Mandate radar', body: 'Casablanca, Bouskoura, Marrakesh, Rabat, Tangier, Agadir, Dubai, Abu Dhabi, RAK, Sharjah.' },
    { step: '03', title: 'Personal split', body: 'Gross commission, 12% Tivela fee, optional co-broker. Compared with a classic agency’s 45%.' },
    { step: '04', title: 'Cross-border matching', body: 'Scored buyers, FR / EN / AR script, number masked until the mandate locks.' }
  ],
  previewEyebrow: 'Interactive preview',
  previewTitle: 'The agent dashboard, clickable before signup',
  previewLead: 'Filter a city, compute your net, launch a WhatsApp script. Figures follow your settings.',
  faqTitle: 'Agent questions',
  faq: [
    { q: 'Why 88% and not 90% by default?', a: 'The independent plan keeps a 12% platform fee. The slider goes to 90% if your commercial agreement allows it. Formula: price × commission × keep × (1 − co-broker).' },
    { q: 'Does the radar invent mandates?', a: 'Demo cards reuse /vendre-express files. A live pitch posts to /api/workspace/pitches; without a session it stays local.' },
    { q: 'Can I message a buyer before the mandate?', a: 'WhatsApp opens with the script and no number. The phone appears only after the mandate locks.' }
  ],
  closeTitle: 'Move from radar to the real desk',
  closeLead: 'Create independent-agent access, or open the demo workspace.',
  workspaceEyebrow: 'Agent workspace',
  workspaceTitle: 'Independent desk',
  workspaceLead: 'Morocco ↔ UAE. Three actions, one radar, one split, one matcher.',
  demoBanner: 'Demo mode — unauthenticated API pitches stay local.',
  nbaEyebrow: 'Next best action',
  navToday: 'Today',
  navRadar: 'Radar',
  navSplit: 'Commission',
  navMatch: 'Matching',
  routineTitle: 'Closing routine',
  routineLead: 'Three actions, in this order. Tick them to close the morning loop.',
  markDone: 'Mark done',
  done: 'Done',
  radarTitle: 'Open mandate radar',
  radarLead: 'Filter market and city. Smart Estimate anchors your proposal.',
  allCities: 'All cities',
  marketAll: 'All markets',
  marketMa: 'Morocco',
  marketAe: 'UAE',
  verified: 'Verified seller',
  pendingKyc: 'KYC in review',
  estimate: 'Smart Estimate',
  pitchCta: 'Send my mandate proposal',
  pitchCommission: 'Commission %',
  pitchPlan: 'Go-to-market plan',
  pitchSend: 'Send my mandate proposal',
  pitchSent: 'Proposal recorded.',
  pitchDemo: 'API unauthenticated — proposal kept in demo.',
  pitchExists: 'A proposal already exists for this mandate.',
  pitchError: 'Commission and plan (8 characters min.) required.',
  splitTitle: 'Commission and split',
  splitLead: 'Agent net after Tivela, compared with a classic agency that leaves you 40–50%.',
  price: 'Sale price',
  rate: 'Commission %',
  cobroker: 'Co-broker share',
  keepTivela: 'Tivela keep (85–90%)',
  keepAgency: 'Classic agency keep (40–50%)',
  gross: 'Gross commission',
  traditionalNet: 'Classic agency net',
  tivelaNet: 'Tivela independent net',
  uplift: 'Gap in your favour',
  splitHint: 'Tivela net = price × rate × keep × (1 − co-broker). Classic net = price × rate × agency keep.',
  matchTitle: 'Buyer matching',
  matchLead: 'Each card opens a WhatsApp script in the selected language.',
  score: 'Score',
  scriptLang: 'Script language',
  whatsapp: 'Launch WhatsApp',
  masked: 'PII masked — mandate unlocked',
  unlocked: 'Mandate locked — contact open',
  hours: 'h',
  waiting: 'Waiting',
  openWorkspace: 'Open the full workspace',
  createAccount: 'Create agent access',
  monthlyNet: 'Projected monthly net',
  monthlyHint: 'Closings × Tivela net on the entered ticket. Working assumption, not a guarantee.'
};

const AR: AgentCopy = {
  ...FR,
  metaTitle: 'مساحة الوكيل المستقل — تيڤيلا العقارية',
  metaDescription: 'مساحة وكيل تيڤيلا: رادار وكالات المغرب ↔ الإمارات، تقسيم حتى 88٪ صافٍ، مطابقة مشترين ونصوص واتساب ثلاثية اللغة.',
  landingEyebrow: 'للوكلاء المستقلين',
  landingTitle: 'يوم الإغلاق',
  landingAccent: 'مرسوم مسبقاً',
  landingLead:
    'ثلاثة إجراءات صباحاً. رادار وكالات مفتوحة. تقسيم واضح مقابل الوكالة التقليدية. نص واتساب بلغة المشتري. المساحة تبني الطريق وأنت تسلكه.',
  landingCta: 'فتح مساحة الوكيل',
  landingPreview: 'تجربة الرادار مباشرة',
  corridorTitle: 'من الوكالة المفتوحة إلى الزيارة المؤكدة',
  corridorLead: 'ممر الوكيل أربع محطات. لكل محطة مخرج واحد: الإجراء التالي.',
  corridor: [
    { step: '01', title: 'روتين اليوم', body: 'عرض، متابعة واتساب، تأكيد زيارة. ثلاث بطاقات لا نظام فارغ.' },
    { step: '02', title: 'رادار الوكالات', body: 'الدار البيضاء، بوسكورة، مراكش، الرباط، طنجة، أكادير، دبي، أبوظبي، رأس الخيمة، الشارقة.' },
    { step: '03', title: 'التقسيم الشخصي', body: 'عمولة إجمالية، رسوم تيڤيلا 12٪، وسيط مشارك اختياري. مقارنة بـ 45٪ في وكالة تقليدية.' },
    { step: '04', title: 'مطابقة عابرة للحدود', body: 'مشترون مقيّمون، نص فرنسي / إنجليزي / عربي، الرقم مخفي حتى تثبيت الوكالة.' }
  ],
  previewEyebrow: 'معاينة تفاعلية',
  previewTitle: 'لوحة الوكيل قابلة للنقر قبل التسجيل',
  previewLead: 'صفِّ مدينة، احسب صافيك، أطلق نص واتساب. الأرقام تتبع إعداداتك.',
  faqTitle: 'أسئلة الوكيل',
  faq: [
    { q: 'لماذا 88٪ وليس 90٪ افتراضياً؟', a: 'خطة الوكيل المستقل تقتطع 12٪ للمنصة. المنزلق يصل إلى 90٪ إذا سمح الاتفاق. المعادلة: السعر × العمولة × الحصة × (1 − الوسيط المشارك).' },
    { q: 'هل يخترع الرادار وكالات؟', a: 'بطاقات العرض تعيد ملفات /vendre-express. العرض الحقيقي يُرسل إلى /api/workspace/pitches؛ بلا جلسة يبقى محلياً.' },
    { q: 'هل أراسل مشترياً قبل الوكالة؟', a: 'واتساب يُفتح بالنص بلا رقم. يظهر الهاتف بعد تثبيت الوكالة فقط.' }
  ],
  closeTitle: 'انتقل من الرادار إلى المكتب الحقيقي',
  closeLead: 'أنشئ دخول الوكيل المستقل، أو افتح مساحة العرض.',
  workspaceEyebrow: 'مساحة الوكيل',
  workspaceTitle: 'مكتب مستقل',
  workspaceLead: 'المغرب ↔ الإمارات. ثلاثة إجراءات، رادار، تقسيم، مطابقة.',
  demoBanner: 'وضع تجريبي — عروض الواجهة غير الموثّقة تبقى محلية.',
  nbaEyebrow: 'الإجراء التالي',
  navToday: 'اليوم',
  navRadar: 'الرادار',
  navSplit: 'العمولة',
  navMatch: 'المطابقة',
  routineTitle: 'روتين الإغلاق',
  routineLead: 'ثلاثة إجراءات بهذا الترتيب. علّموها لإغلاق حلقة الصباح.',
  markDone: 'تعليم كمنجز',
  done: 'منجز',
  radarTitle: 'رادار الوكالات المفتوحة',
  radarLead: 'صفِّ السوق والمدينة. التقدير الذكي يثبّت عرضك.',
  allCities: 'كل المدن',
  marketAll: 'كل الأسواق',
  marketMa: 'المغرب',
  marketAe: 'الإمارات',
  verified: 'بائع موثّق',
  pendingKyc: 'اعرف عميلك قيد المراجعة',
  estimate: 'التقدير الذكي',
  pitchCta: 'إرسال عرض الوكالة',
  pitchCommission: 'العمولة ٪',
  pitchPlan: 'خطة التسويق',
  pitchSend: 'إرسال عرض الوكالة',
  pitchSent: 'تم تسجيل العرض.',
  pitchDemo: 'الواجهة غير موثّقة — العرض محفوظ في الوضع التجريبي.',
  pitchExists: 'يوجد عرض مسبقاً على هذه الوكالة.',
  pitchError: 'العمولة والخطة (8 أحرف على الأقل) مطلوبان.',
  splitTitle: 'العمولة والتقسيم',
  splitLead: 'صافي الوكيل بعد تيڤيلا، مقارنة بوكالة تقليدية تترك لك 40–50٪.',
  price: 'سعر البيع',
  rate: 'العمولة ٪',
  cobroker: 'حصة الوسيط المشارك',
  keepTivela: 'حصة تيڤيلا (85–90٪)',
  keepAgency: 'حصة الوكالة التقليدية (40–50٪)',
  gross: 'العمولة الإجمالية',
  traditionalNet: 'صافي الوكالة التقليدية',
  tivelaNet: 'صافي تيڤيلا المستقل',
  uplift: 'الفارق لصالحك',
  splitHint: 'صافي تيڤيلا = السعر × النسبة × الحصة × (1 − الوسيط). الصافي التقليدي = السعر × النسبة × حصة الوكالة.',
  matchTitle: 'مطابقة المشترين',
  matchLead: 'كل بطاقة تفتح نص واتساب باللغة المختارة.',
  score: 'الدرجة',
  scriptLang: 'لغة النص',
  whatsapp: 'فتح واتساب',
  masked: 'بيانات مخفية — الوكالة غير مثبتة',
  unlocked: 'الوكالة مثبتة — الاتصال مفتوح',
  hours: 'س',
  waiting: 'قيد الانتظار',
  openWorkspace: 'فتح المساحة الكاملة',
  createAccount: 'إنشاء دخول وكيل',
  monthlyNet: 'الصافي الشهري المتوقع',
  monthlyHint: 'الإغلاقات × صافي تيڤيلا على التذكرة المدخلة. فرضية عمل لا ضمان.'
};

const TABLE: Record<DashLocale, AgentCopy> = { fr: FR, en: EN, ar: AR };

export function agentCopy(locale: string): AgentCopy {
  return TABLE[asDashLocale(locale)];
}
