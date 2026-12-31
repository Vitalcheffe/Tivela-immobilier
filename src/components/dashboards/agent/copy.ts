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
  signedOutBanner: string;
  connectedBanner: string;
  navToday: string;
  visitsToday: string;
  visitsRoute: string;
  visitsItinerary: string;
  visitsOpenListing: string;
  visitsUnknownListing: string;
  visitsUnknownVisitor: string;
  navRadar: string;
  navSplit: string;
  navMatch: string;
  nbaEyebrow: string;
  nbaEmpty: string;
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
  hours: string;
  waiting: string;
  pitchesIn: string;
  pitchesInOne: string;
  pitchCommission: string;
  pitchPlan: string;
  pitchSend: string;
  pitchSent: string;
  pitchExists: string;
  pitchError: string;
  actionUnauthorized: string;
  emptyRadarTitle: string;
  emptyRadarBody: string;
  emptyRadarCta: string;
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
  monthlyNet: string;
  monthlyHint: string;
  matchTitle: string;
  matchLead: string;
  score: string;
  whatsapp: string;
  masked: string;
  emptyMatchTitle: string;
  emptyMatchBody: string;
  emptyMatchCta: string;
  openWorkspace: string;
  createAccount: string;
  signInCta: string;
}

const FR: AgentCopy = {
  metaTitle: 'Espace agent indépendant — Tivela Immobilier',
  metaDescription:
    'Workspace agent Tivela : radar de mandats réels Maroc ↔ Émirats, split jusqu’à 88 % net, matching sur vos leads réels et scripts WhatsApp trilingues.',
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
    { step: '01', title: 'Routine du jour', body: 'Pitch, relance, visite. Trois cartes générées depuis vos lignes réelles — jamais un CRM vide.' },
    { step: '02', title: 'Radar de mandats', body: 'Mandats réels de seller_mandates, filtrés par ville. Aucune carte d’exemple.' },
    { step: '03', title: 'Split personnel', body: 'Commission brute, retenue Tivela 12 %, co-broker éventuel. Comparé au 45 % d’une agence classique.' },
    { step: '04', title: 'Matching guidé', body: 'Vos leads réels, scorés, script FR / EN / AR, contact masqué tant que le mandat n’est pas verrouillé.' }
  ],
  previewEyebrow: 'Exemple — aperçu interactif',
  previewTitle: 'Le dashboard agent, cliquable avant inscription',
  previewLead:
    'Exemple de parcours : les calculateurs ci-dessous sont réels et suivent vos réglages. Aucune donnée fictive n’est affichée — sans session, chaque section reste vide et guidée.',
  faqTitle: 'Questions d’agent',
  faq: [
    { q: 'Pourquoi 88 % et pas 90 % par défaut ?', a: 'Le plan agent indépendant retient 12 % plateforme. Le curseur monte jusqu’à 90 % si votre accord commercial le prévoit. La formule reste : prix × commission × keep × (1 − co-broker).' },
    { q: 'Le radar invente-t-il des mandats ?', a: 'Non. Le radar n’affiche que les mandats réels de seller_mandates. Sans session ou sans mandat, vous voyez un état vide guidé — jamais une carte d’exemple.' },
    { q: 'Puis-je écrire à un acheteur avant le mandat ?', a: 'WhatsApp s’ouvre avec le script, sans numéro. Le téléphone reste masqué tant que le mandat n’est pas verrouillé.' }
  ],
  closeTitle: 'Passez de l’exemple au desk réel',
  closeLead: 'Créez l’accès agent indépendant, ou explorez l’aperçu pour comprendre le corridor.',
  workspaceEyebrow: 'Workspace agent',
  workspaceTitle: 'Votre desk indépendant',
  workspaceLead: 'Maroc ↔ Émirats. Une routine générée de vos lignes réelles, un radar, un split, un matcher.',
  signedOutBanner:
    'Aperçu — connectez-vous pour afficher vos données réelles. Ce workspace n’invente aucune ligne : sans session, chaque section reste vide et guidée.',
  connectedBanner: 'Données réelles synchronisées — mandats, leads et propositions.',
  navToday: 'Aujourd’hui',
  visitsToday: 'Visites du jour',
  visitsRoute: 'Itinéraire du jour',
  visitsItinerary: 'Itinéraire',
  visitsOpenListing: 'Revoir la fiche',
  visitsUnknownListing: 'Bien inconnu',
  visitsUnknownVisitor: 'Visiteur',
  navRadar: 'Radar',
  navSplit: 'Commission',
  navMatch: 'Matching',
  nbaEyebrow: 'Prochaine action',
  nbaEmpty: 'Aucune donnée réelle pour l’instant. On construit le chemin du client : pitchez un mandat ou capturez un lead — la prochaine action apparaîtra ici.',
  routineTitle: 'Routine de closing',
  routineLead: 'Générée uniquement depuis vos lignes réelles. Cochez les actions pour fermer la boucle du matin.',
  markDone: 'Marquer fait',
  done: 'Fait',
  radarTitle: 'Radar de mandats',
  radarLead: 'Mandats réels ouverts (seller_mandates), filtrés par marché et par ville.',
  allCities: 'Toutes villes',
  marketAll: 'Tous marchés',
  marketMa: 'Maroc',
  marketAe: 'Émirats',
  verified: 'Vendeur vérifié',
  pendingKyc: 'Profil vendeur incomplet',
  hours: 'h',
  waiting: 'En attente',
  pitchesIn: 'pitches reçus',
  pitchesInOne: 'pitch reçu',
  pitchCommission: 'Commission %',
  pitchPlan: 'Plan marketing',
  pitchSend: 'Envoyer la proposition',
  pitchSent: 'Proposition enregistrée.',
  pitchExists: 'Une proposition existe déjà pour ce mandat.',
  pitchError: 'Envoi impossible. Vérifiez commission et plan (8 caractères min.).',
  actionUnauthorized: 'Connectez-vous pour effectuer cette action.',
  emptyRadarTitle: 'Aucun mandat ouvert pour l’instant',
  emptyRadarBody:
    'Les vendeurs publient via /vendre-express. Dès qu’un mandat réel arrive, il apparaît ici avec sa ville, son délai d’attente et le nombre de pitches reçus.',
  emptyRadarCta: 'Voir /vendre-express',
  splitTitle: 'Split personnel',
  splitLead: 'Commission brute, retenue plateforme, co-broker. Comparez au régime d’agence classique.',
  price: 'Prix de vente',
  rate: 'Commission',
  cobroker: 'Part co-broker',
  keepTivela: 'Part gardée (Tivela)',
  keepAgency: 'Part gardée (agence)',
  gross: 'Commission brute',
  traditionalNet: 'Net agence classique',
  tivelaNet: 'Net Tivela',
  uplift: 'Gain Tivela',
  splitHint: 'Formule : prix × commission × part gardée × (1 − co-broker).',
  monthlyNet: 'Net mensuel estimé',
  monthlyHint: 'Net mensuel = closings × net Tivela sur le ticket saisi (hypothèse de travail, pas une donnée).',
  matchTitle: 'Matching acheteurs',
  matchLead: 'Vos leads réels, scorés. Le script WhatsApp se génère dans la langue choisie ; le contact reste masqué.',
  score: 'Score',
  whatsapp: 'WhatsApp',
  masked: 'Contact masqué — RGPD',
  emptyMatchTitle: 'Déverrouillez un lead pour générer le script',
  emptyMatchBody:
    'Aucun lead réel disponible pour l’instant. Les demandes capturées sur le site apparaîtront ici — jamais de fiche acheteur d’exemple.',
  emptyMatchCta: 'Pitchez un mandat',
  openWorkspace: 'Ouvrir le workspace complet',
  createAccount: 'Créer un accès agent',
  signInCta: 'Créer mon accès'
};

const EN: AgentCopy = {
  ...FR,
  nbaEyebrow: 'Next action',
  metaTitle: 'Independent agent workspace — Tivela Immobilier',
  metaDescription:
    'Tivela agent workspace: real-mandate radar Morocco ↔ UAE, split up to 88% net, matching on your real leads and trilingual WhatsApp scripts.',
  landingEyebrow: 'For independent agents',
  landingTitle: 'Your closing day, already',
  landingAccent: 'mapped',
  landingLead: 'Three morning actions, a real-mandate radar, and a desk that stays empty until your own pipeline exists.',
  landingCta: 'Open the agent workspace',
  landingPreview: 'Try the live radar',
  previewEyebrow: 'Example — interactive preview',
  previewLead:
    'Example journey: the calculators below are real and follow your settings. No fictional data is displayed — without a session, every section stays empty and guided.',
  closeTitle: 'Move from the example to the real desk',
  closeLead: 'Create independent-agent access, or explore the preview to understand the corridor.',
  workspaceTitle: 'Your independent desk',
  workspaceLead: 'Morocco ↔ UAE. A routine generated from your real rows, a radar, a split, a matcher.',
  signedOutBanner: 'Preview — sign in to display your real data. This workspace never invents rows: without a session, every section stays empty and guided.',
  connectedBanner: 'Real data synced — mandates, leads and pitches.',
  navToday: 'Today',
  visitsToday: 'Today’s visits',
  visitsRoute: 'Today’s route',
  visitsItinerary: 'Directions',
  visitsOpenListing: 'Open listing',
  visitsUnknownListing: 'Unknown listing',
  visitsUnknownVisitor: 'Visitor',
  navRadar: 'Radar',
  navSplit: 'Commission',
  navMatch: 'Matching',
  routineTitle: 'Closing routine',
  routineLead: 'Generated only from your real rows. Tick the actions to close the morning loop.',
  markDone: 'Mark done',
  done: 'Done',
  radarLead: 'Real open mandates (seller_mandates), filtered by market and city.',
  allCities: 'All cities',
  marketAll: 'All markets',
  marketMa: 'Morocco',
  marketAe: 'UAE',
  verified: 'Verified seller',
  pendingKyc: 'Seller profile incomplete',
  hours: 'h',
  waiting: 'Waiting',
  pitchesIn: 'pitches in',
  pitchesInOne: 'pitch in',
  pitchSend: 'Send proposal',
  pitchSent: 'Proposal recorded.',
  pitchExists: 'A proposal already exists for this mandate.',
  pitchError: 'Could not send. Check commission and plan (8 characters min.).',
  actionUnauthorized: 'Sign in to perform this action.',
  emptyRadarTitle: 'No open mandate yet',
  emptyRadarBody: 'Sellers publish via /vendre-express. As soon as a real mandate arrives, it shows up here with its city, waiting time and pitches received.',
  emptyRadarCta: 'See /vendre-express',
  splitTitle: 'Personal split',
  gross: 'Gross commission',
  traditionalNet: 'Classic agency net',
  tivelaNet: 'Tivela net',
  uplift: 'Tivela gain',
  matchLead: 'Your real leads, scored. The WhatsApp script generates in the chosen language; the contact stays masked.',
  emptyMatchTitle: 'Unlock a lead to generate the script',
  emptyMatchBody: 'No real lead available yet. Requests captured on the site will appear here — never a sample buyer card.',
  emptyMatchCta: 'Pitch a mandate',
  openWorkspace: 'Open the full workspace',
  createAccount: 'Create agent access',
  signInCta: 'Create my access',
  workspaceEyebrow: 'Agent workspace',
  nbaEmpty: 'No real data yet. Capture a lead or pitch a mandate and the next action will appear here.',
  radarTitle: 'Mandate radar',
  matchTitle: 'Lead matching',
  previewTitle: 'Desk preview',
  masked: 'Contact masked',
  whatsapp: 'WhatsApp',
  pitchCommission: 'Commission %',
  pitchPlan: 'Marketing plan',
  price: 'Price',
  rate: 'Rate',
  score: 'Score',
  cobroker: 'Co-broker',
  keepAgency: 'Agency share',
  keepTivela: 'Tivela share',
  monthlyNet: 'Monthly net',
  monthlyHint: 'Indicative.',
  splitLead: 'Your split on a real mandate.',
  splitHint: 'Indicative.',
  corridorTitle: 'Corridor',
  corridorLead: 'Morocco and the UAE.',
  faqTitle: 'FAQ',
  corridor: [
    { step: '01', title: 'Daily routine', body: 'Pitch, follow-up, visit. Three cards generated from your real rows — never an empty CRM.' },
    { step: '02', title: 'Mandate radar', body: 'Real mandates from seller_mandates, filtered by city. No sample cards.' },
    { step: '03', title: 'Personal split', body: 'Gross commission, 12 % Tivela retention, optional co-broker. Compared with the 45 % of a traditional agency.' },
    { step: '04', title: 'Guided matching', body: 'Your real leads, scored, FR / EN / AR script, contact hidden until the mandate is locked.' }
  ],
  faq: [
    { q: 'Why 88 % and not 90 % by default?', a: 'The independent agent plan retains 12 % for the platform. The slider goes up to 90 % if your commercial agreement provides for it. The formula stays: price × commission × keep × (1 − co-broker).' },
    { q: 'Does the radar invent mandates?', a: 'No. The radar shows only real mandates from seller_mandates. Without a session or without a mandate, you see a guided empty state — never a sample card.' },
    { q: 'Can I message a buyer before the mandate?', a: 'WhatsApp opens with the script, without a number. The phone stays hidden until the mandate is locked.' }
  ],
};

const AR: AgentCopy = {
  ...FR,
  metaTitle: 'مساحة الوكيل المستقل — تيڤيلا العقارية',
  landingEyebrow: 'للوكلاء المستقلين',
  landingTitle: 'يوم الإغلاق لديكم',
  landingAccent: 'مرسوم سلفاً',
  landingCta: 'فتح مساحة الوكيل',
  landingPreview: 'تجربة الرادار مباشرة',
  previewEyebrow: 'مثال — معاينة تفاعلية',
  previewLead: 'مثال للمسار: الحاسبات أدناه حقيقية وتتبع إعداداتكم. لا تُعرض أي بيانات وهمية — بدون جلسة يبقى كل قسم فارغاً وموجَّهاً.',
  closeTitle: 'انتقلوا من المثال إلى المكتب الحقيقي',
  closeLead: 'أنشئوا دخول الوكيل المستقل، أو استكشفوا المعاينة لفهم الممر.',
  workspaceEyebrow: 'مساحة الوكيل',
  workspaceTitle: 'مكتبكم المستقل',
  workspaceLead: 'المغرب ↔ الإمارات. روتين مولَّد من صفوفكم الحقيقية، رادار، قسمة، مطابقة.',
  signedOutBanner: 'معاينة — سجّلوا الدخول لعرض بياناتكم الحقيقية. هذه المساحة لا تختلق أي سطر: بدون جلسة يبقى كل قسم فارغاً وموجَّهاً.',
  connectedBanner: 'بيانات حقيقية متزامنة — الوكالات والعملاء والعروض.',
  navToday: 'اليوم',
  visitsToday: 'زيارات اليوم',
  visitsRoute: 'مسار اليوم',
  visitsItinerary: 'الاتجاهات',
  visitsOpenListing: 'عرض صفحة العقار',
  visitsUnknownListing: 'عقار غير معروف',
  visitsUnknownVisitor: 'زائر',
  navRadar: 'الرادار',
  navSplit: 'العمولة',
  navMatch: 'المطابقة',
  nbaEyebrow: 'الإجراء التالي',
  routineTitle: 'روتين الإغلاق',
  routineLead: 'مولَّد فقط من صفوفكم الحقيقية. ضعوا علامة على الإجراءات لإغلاق حلقة الصباح.',
  markDone: 'وضع علامة تم',
  done: 'تم',
  radarTitle: 'رادار الوكالات',
  radarLead: 'وكالات حقيقية مفتوحة (seller_mandates)، مصفّاة بالسوق والمدينة.',
  allCities: 'كل المدن',
  marketAll: 'كل الأسواق',
  marketMa: 'المغرب',
  marketAe: 'الإمارات',
  verified: 'بائع موثّق',
  pendingKyc: 'ملف البائع غير مكتمل',
  hours: 'س',
  waiting: 'قيد الانتظار',
  pitchesIn: 'عروض مستلمة',
  pitchesInOne: 'عرض مستلم',
  pitchCommission: 'العمولة ٪',
  pitchPlan: 'خطة التسويق',
  pitchSend: 'إرسال العرض',
  pitchSent: 'تم تسجيل العرض.',
  pitchExists: 'يوجد عرض مسبقاً على هذه الوكالة.',
  pitchError: 'تعذّر الإرسال. تحقق من العمولة والخطة (8 أحرف على الأقل).',
  actionUnauthorized: 'سجّلوا الدخول لتنفيذ هذا الإجراء.',
  emptyRadarTitle: 'لا وكالات مفتوحة بعد',
  emptyRadarBody: 'ينشر البائعون عبر /vendre-express. حالما تصل وكالة حقيقية تظهر هنا مع مدينتها ومدة انتظارها وعدد العروض.',
  emptyRadarCta: 'رؤية /vendre-express',
  matchTitle: 'مطابقة المشترين',
  matchLead: 'عملاؤكم الحقيقيون، مقيَّمون. يتولَّد نص واتساب باللغة المختارة، وجهة الاتصال تبقى مخفية.',
  score: 'الدرجة',
  whatsapp: 'واتساب',
  masked: 'جهة الاتصال مخفية — حماية البيانات',
  emptyMatchTitle: 'افتحوا قفل عميل لتوليد النص',
  emptyMatchBody: 'لا عميل حقيقي متاح بعد. تظهر هنا الطلبات المسجَّلة على الموقع — بلا أي بطاقة مثالية.',
  emptyMatchCta: 'قدّموا عرض وكالة',
  openWorkspace: 'فتح المساحة الكاملة',
  createAccount: 'إنشاء دخول وكيل',
  signInCta: 'إنشاء دخولي',
  corridorTitle: 'من التفويض المفتوح إلى الزيارة المؤكدة',
  corridorLead: 'مسار الوكيل في أربع محطات. لكل محطة مخرج واحد: الخطوة التالية.',
  corridor: [
    { step: '01', title: 'روتين اليوم', body: 'عرض، متابعة، زيارة. ثلاث بطاقات مولّدة من سطورك الحقيقية — وليست إدارة عملاء فارغة.' },
    { step: '02', title: 'رادار التفويضات', body: 'تفويضات حقيقية من seller_mandates، مصفّاة حسب المدينة. لا بطاقات تجريبية.' },
    { step: '03', title: 'الحصة الشخصية', body: 'العمولة الإجمالية، اقتطاع تيڤيلا 12 %، ووسيط مشارك عند الاقتضاء. مقارنة بـ 45 % في وكالة تقليدية.' },
    { step: '04', title: 'مطابقة موجّهة', body: 'طلباتك الحقيقية، مرتبة بالنقاط، بنص FR / EN / AR، وجهة اتصال مخفية ما دام التفويض غير مثبّت.' }
  ],
  faqTitle: 'أسئلة الوكلاء',
  faq: [
    { q: 'لماذا 88 % وليس 90 % افتراضيًا؟', a: 'تحتفظ خطة الوكيل المستقل بـ 12 % للمنصة. يرتفع المؤشر حتى 90 % إذا نصّ اتفاقك التجاري على ذلك. تبقى الصيغة: السعر × العمولة × الحصة × (1 − الوسيط المشارك).' },
    { q: 'هل يختلق الرادار تفويضات؟', a: 'لا. لا يعرض الرادار إلا التفويضات الحقيقية من seller_mandates. بدون جلسة أو بدون تفويض ترى حالة فارغة موجّهة — وليس بطاقة تجريبية أبدًا.' },
    { q: 'هل يمكنني مراسلة مشترٍ قبل التفويض؟', a: 'يُفتح واتساب مع النص الجاهز، بدون رقم. يبقى الهاتف مخفيًا ما دام التفويض غير مثبّت.' }
  ],
  previewTitle: 'لوحة الوكيل، قابلة للتجربة قبل التسجيل',
  splitTitle: 'الحصة الشخصية',
  splitLead: 'العمولة الإجمالية، اقتطاع المنصة، الوسيط المشارك. قارن مع نظام الوكالة التقليدية.',
  price: 'سعر البيع',
  rate: 'العمولة',
  gross: 'العمولة الإجمالية',
  keepTivela: 'الحصة المحتفظ بها (تيڤيلا)',
  keepAgency: 'الحصة المحتفظ بها (الوكالة)',
  cobroker: 'حصة الوسيط المشارك',
  tivelaNet: 'صافي تيڤيلا',
  traditionalNet: 'صافي الوكالة التقليدية',
  uplift: 'الفارق لصالح تيڤيلا',
  splitHint: 'الصيغة: السعر × العمولة × الحصة المحتفظ بها × (1 − الوسيط المشارك).',
  monthlyNet: 'الصافي الشهري المقدّر',
  monthlyHint: 'الصافي الشهري = عدد الإغلاقات × صافي تيڤيلا على حجم الصفقة المدخل (فرضية عمل، وليس معطى).',
  nbaEmpty: 'لا توجد بيانات حقيقية بعد. نبني مسار العميل: اعرض تفويضًا أو التقط طلبًا — وستظهر الخطوة التالية هنا.',
};

const TABLE: Record<DashLocale, AgentCopy> = { fr: FR, en: EN, ar: AR };

export function agentCopy(locale: string): AgentCopy {
  return TABLE[asDashLocale(locale)];
}
