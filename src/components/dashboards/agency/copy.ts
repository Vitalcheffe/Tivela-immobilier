import { asDashLocale, type DashLocale } from './locale';

export interface AgencyCopy {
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
  calcTitle: string;
  calcLead: string;
  calcSeats: string;
  calcDeals: string;
  calcTicket: string;
  calcCommission: string;
  calcPlan: string;
  planPro: string;
  planElite: string;
  calcRevenue: string;
  calcCost: string;
  calcNet: string;
  calcHint: string;
  roiTitle: string;
  roiLead: string;
  roiResponse: string;
  roiClose: string;
  roiHours: string;
  roiExtra: string;
  roiRate: string;
  roiHint: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  closeTitle: string;
  closeLead: string;
  workspaceEyebrow: string;
  workspaceTitle: string;
  workspaceLead: string;
  demoBanner: string;
  apiBanner: string;
  navOverview: string;
  navPipeline: string;
  navMandates: string;
  navTeam: string;
  navRoi: string;
  nbaEyebrow: string;
  nbaMandates: string;
  nbaSla: string;
  nbaVisit: string;
  nbaClosing: string;
  nbaCta: string;
  kpiWeighted: string;
  kpiWeightedHint: string;
  kpiSeats: string;
  kpiSeatsHint: string;
  kpiSla: string;
  kpiSlaHint: string;
  kpiWin: string;
  kpiWinHint: string;
  marketAll: string;
  marketMa: string;
  marketAe: string;
  pipelineTitle: string;
  pipelineLead: string;
  stages: Record<'lead' | 'pitched' | 'visit' | 'offer' | 'closing', string>;
  advance: string;
  whatsapp: string;
  masked: string;
  unlocked: string;
  assign: string;
  dropHere: string;
  emptyColumn: string;
  mandatesTitle: string;
  mandatesLead: string;
  verified: string;
  pendingKyc: string;
  waiting: string;
  pitchesIn: string;
  estimate: string;
  pitchCta: string;
  pitchCommission: string;
  pitchExclusive: string;
  pitchPlan: string;
  pitchSend: string;
  pitchSent: string;
  pitchDemo: string;
  pitchExists: string;
  pitchError: string;
  pitchesInOne: string;
  teamTitle: string;
  teamLead: string;
  invite: string;
  inviteName: string;
  inviteEmail: string;
  inviteRole: string;
  seatsFull: string;
  inviteExists: string;
  inviteFailed: string;
  upgrade: string;
  routing: string;
  unassigned: string;
  roles: Record<'owner' | 'manager' | 'agent' | 'assistant', string>;
  hours: string;
  openWorkspace: string;
  createAccount: string;
}

const FR: AgencyCopy = {
  metaTitle: 'Espace agence — Tivela Immobilier',
  metaDescription:
    'Workspace agence Tivela : pipeline guidé, mandats vendeurs vérifiés, sièges équipe et commissions justifiées Maroc ↔ Émirats.',
  landingEyebrow: 'Pour les agences',
  landingTitle: 'Le corridor commercial de votre',
  landingAccent: 'agence',
  landingLead:
    'Chaque mandat vendeur, chaque siège et chaque closing suit un chemin unique : qualifier, pitcher, visiter, compromettre, signer. Le workspace calcule, masque les contacts jusqu’au mandat, et pousse l’équipe vers l’action suivante.',
  landingCta: 'Ouvrir le workspace agence',
  landingPreview: 'Tester le pipeline en direct',
  corridorTitle: 'De l’arrivage vendeur au closing notaire',
  corridorLead: 'Cinq stations. Aucune impasse. Chaque écran dit quoi faire ensuite, et pourquoi le chiffre affiché est vrai.',
  corridor: [
    { step: '01', title: 'Mandats vérifiés', body: 'Les dossiers /vendre-express arrivent avec Smart Estimate, délai d’attente et nombre de pitches déjà reçus.' },
    { step: '02', title: 'Pitch structuré', body: 'Commission %, exclusivité et plan marketing. Le vendeur compare des propositions, pas des plaquettes.' },
    { step: '03', title: 'Pipeline pondéré', body: 'Le volume affiché = Σ (prix × probabilité d’étape × commission). Rien n’est un vanity metric.' },
    { step: '04', title: 'Sièges et routing', body: 'Chaque lead a un titulaire. À saturation du plan, le workspace ouvre /tarifs au lieu de bloquer en silence.' },
    { step: '05', title: 'Closing guidé', body: 'WhatsApp prérempli, contacts masqués tant que le mandat n’est pas verrouillé, puis passage notaire / DLD.' }
  ],
  previewEyebrow: 'Aperçu interactif',
  previewTitle: 'Le dashboard agence, cliquable avant inscription',
  previewLead: 'Déplacez une affaire, calculez vos sièges, pitchez un mandat. Les totaux se recalculent sous vos yeux.',
  calcTitle: 'Calculateur de sièges',
  calcLead: 'Agence Pro = 5 sièges. Elite = 15. Le coût mensuel est comparé à une seule commission pondérée.',
  calcSeats: 'Sièges actifs',
  calcDeals: 'Affaires / mois',
  calcTicket: 'Ticket moyen (MAD)',
  calcCommission: 'Commission moyenne',
  calcPlan: 'Plan recommandé',
  planPro: 'Agence Pro · 5 sièges',
  planElite: 'Agence Elite · 15 sièges',
  calcRevenue: 'Commission brute mensuelle',
  calcCost: 'Abonnement Tivela',
  calcNet: 'Reste après abonnement',
  calcHint: 'Formule : affaires × ticket × commission. L’abonnement est converti depuis le tarif MAD du plan.',
  roiTitle: 'Simulateur de délai de réponse',
  roiLead: 'Sur Tivela, 34 % des mandats pitchés sous 4 h se signent. Le simulateur isole l’effet du SLA, pas une promesse commerciale.',
  roiResponse: 'Votre délai moyen actuel (heures)',
  roiClose: 'Mandats signés / pitchés aujourd’hui',
  roiHours: 'Heures récupérées / semaine',
  roiExtra: 'Mandats additionnels estimés / mois',
  roiRate: 'Taux de signature modélisé',
  roiHint: 'Si délai ≤ 4 h, taux cible 34 %. Au-delà, le taux décroît de 2,5 pts par heure, plancher 12 %. Les mandats additionnels comparent ce taux au 34 % cible.',
  faqTitle: 'Questions d’agence',
  faq: [
    { q: 'Les contacts vendeurs sont-ils visibles tout de suite ?', a: 'Non. Tant que le mandat n’est pas verrouillé, le téléphone reste masqué et WhatsApp part sans numéro. C’est le verrou anti-contournement.' },
    { q: 'Que se passe-t-il si l’API équipe est fermée ?', a: 'Le workspace bascule sur le roster de démonstration Atlas, avec le même plafond de sièges. Aucun écran vide.' },
    { q: 'Le volume pipeline est-il le stock brut ?', a: 'Non. C’est le volume pondéré : prix × probabilité d’étape × taux de commission, converti dans la devise choisie.' }
  ],
  closeTitle: 'Passez du aperçu au desk réel',
  closeLead: 'Créez l’accès directeur d’agence, ou ouvrez le workspace de démonstration pour continuer le corridor.',
  workspaceEyebrow: 'Workspace agence',
  workspaceTitle: 'Desk Atlas Partners',
  workspaceLead: 'Casablanca ↔ Dubaï. Chaque KPI affiche sa formule. Chaque carte a une action suivante.',
  demoBanner: 'Mode démonstration — l’API équipe / pitches n’est pas authentifiée. Les actions restent locales et réversibles.',
  apiBanner: 'Données équipe synchronisées depuis /api/workspace/team.',
  navOverview: 'Pilotage',
  navPipeline: 'Pipeline',
  navMandates: 'Mandats',
  navTeam: 'Équipe',
  navRoi: 'Sièges & ROI',
  nbaEyebrow: 'Prochaine action',
  nbaMandates: 'mandats vendeurs vérifiés attendent votre proposition — taux de signature moyen 34 % sous 4 h.',
  nbaSla: 'dossiers dépassent le SLA de leur étape. Traitez le plus ancien avant d’ouvrir un nouveau lead.',
  nbaVisit: 'visites sont programmées. Confirmez l’horaire et envoyez le script WhatsApp.',
  nbaClosing: 'dossiers sont au closing notaire. Relisez le compromis avant signature.',
  nbaCta: 'Traiter maintenant',
  kpiWeighted: 'Volume pipeline pondéré',
  kpiWeightedHint: 'Σ (prix × probabilité d’étape × commission %). Probabilités : lead 12 %, pitch 22 %, visite 40 %, offre 70 %, closing 92 %.',
  kpiSeats: 'Utilisation des sièges',
  kpiSeatsHint: 'sièges occupés / max_seats du plan. Un siège invité compte comme occupé.',
  kpiSla: 'SLA de première réponse',
  kpiSlaHint: 'Moyenne des heures entre arrivée du lead et première réponse enregistrée, sur les dossiers visibles.',
  kpiWin: 'Mandats gagnés / pitchés',
  kpiWinHint: 'Mandats acceptés ÷ propositions envoyées, historique + session en cours.',
  marketAll: 'Tous marchés',
  marketMa: 'Maroc',
  marketAe: 'Émirats',
  pipelineTitle: 'Pipeline guidé',
  pipelineLead: 'Nouveau lead → mandat pitché → visite → offre / compromis → closing notaire. Glissez une carte ou avancez d’un clic.',
  stages: {
    lead: 'Nouveau Lead',
    pitched: 'Mandat Pitché',
    visit: 'Visite Programmée',
    offer: 'Offre / Compromis',
    closing: 'Closing Notaire'
  },
  advance: 'Avancer',
  whatsapp: 'WhatsApp closer',
  masked: 'PII masquée — mandat non verrouillé',
  unlocked: 'Mandat verrouillé — contact ouvert',
  assign: 'Titulaire',
  dropHere: 'Déposer ici',
  emptyColumn: 'Aucun dossier — avancez une carte depuis l’étape précédente.',
  mandatesTitle: 'Place des mandats vendeurs',
  mandatesLead: 'Propriétaires issus de /vendre-express. Soumettez une commission et un plan marketing. Le Smart Estimate ancre le prix.',
  verified: 'Vendeur vérifié',
  pendingKyc: 'KYC en cours',
  waiting: 'En attente',
  pitchesIn: 'pitches reçus',
  estimate: 'Smart Estimate',
  pitchCta: 'Rédiger la proposition',
  pitchCommission: 'Commission %',
  pitchExclusive: 'Exclusivité (jours)',
  pitchPlan: 'Plan marketing',
  pitchSend: 'Envoyer la proposition',
  pitchSent: 'Proposition enregistrée.',
  pitchDemo: 'API non authentifiée — proposition conservée en démonstration.',
  pitchExists: 'Une proposition existe déjà pour ce mandat.',
  pitchError: 'Envoi impossible. Vérifiez commission et plan (8 caractères min.).',
  pitchesInOne: 'pitch reçu',
  teamTitle: 'Roster et routing',
  teamLead: 'Invitez jusqu’au plafond du plan. Assignez chaque lead. À saturation, ouvrez /tarifs.',
  invite: 'Inviter un siège',
  inviteName: 'Nom',
  inviteEmail: 'E-mail',
  inviteRole: 'Rôle',
  seatsFull: 'Plafond de sièges atteint.',
  inviteExists: 'Ce siège existe déjà.',
  inviteFailed: 'Invitation impossible. Vérifiez l’e-mail ou le plafond.',
  upgrade: 'Augmenter le plan',
  routing: 'Router les leads ouverts',
  unassigned: 'Non assigné',
  roles: { owner: 'Propriétaire', manager: 'Manager', agent: 'Agent', assistant: 'Assistant' },
  hours: 'h',
  openWorkspace: 'Ouvrir le workspace complet',
  createAccount: 'Créer un accès agence'
};

const EN: AgencyCopy = {
  ...FR,
  metaTitle: 'Agency workspace — Tivela Immobilier',
  metaDescription:
    'Tivela agency workspace: guided pipeline, verified seller mandates, team seats and justified commissions Morocco ↔ UAE.',
  landingEyebrow: 'For agencies',
  landingTitle: 'The commercial corridor of your',
  landingAccent: 'agency',
  landingLead:
    'Every seller mandate, seat and closing follows one path: qualify, pitch, visit, compromise, sign. The workspace computes, masks contacts until the mandate locks, and pushes the team to the next action.',
  landingCta: 'Open the agency workspace',
  landingPreview: 'Try the live pipeline',
  corridorTitle: 'From seller intake to notary closing',
  corridorLead: 'Five stations. No dead ends. Every screen says what to do next, and why the figure on display is true.',
  corridor: [
    { step: '01', title: 'Verified mandates', body: '/vendre-express files arrive with Smart Estimate, waiting time and pitches already in.' },
    { step: '02', title: 'Structured pitch', body: 'Commission %, exclusivity and marketing plan. Sellers compare proposals, not brochures.' },
    { step: '03', title: 'Weighted pipeline', body: 'Displayed volume = Σ (price × stage probability × commission). No vanity metric.' },
    { step: '04', title: 'Seats and routing', body: 'Every lead has an owner. When the plan is full, the workspace opens /tarifs instead of failing silently.' },
    { step: '05', title: 'Guided closing', body: 'Pre-filled WhatsApp, contacts masked until the mandate locks, then notary / DLD.' }
  ],
  previewEyebrow: 'Interactive preview',
  previewTitle: 'The agency dashboard, clickable before signup',
  previewLead: 'Move a deal, size your seats, pitch a mandate. Totals recompute as you go.',
  calcTitle: 'Seat calculator',
  calcLead: 'Agency Pro = 5 seats. Elite = 15. Monthly cost is compared with a single weighted commission.',
  calcSeats: 'Active seats',
  calcDeals: 'Deals / month',
  calcTicket: 'Average ticket (MAD)',
  calcCommission: 'Average commission',
  calcPlan: 'Recommended plan',
  planPro: 'Agency Pro · 5 seats',
  planElite: 'Agency Elite · 15 seats',
  calcRevenue: 'Gross monthly commission',
  calcCost: 'Tivela subscription',
  calcNet: 'Left after subscription',
  calcHint: 'Formula: deals × ticket × commission. Subscription is converted from the plan MAD price.',
  roiTitle: 'Response-time simulator',
  roiLead: 'On Tivela, 34% of mandates pitched within 4 h sign. The simulator isolates SLA, not a sales promise.',
  roiResponse: 'Your current average delay (hours)',
  roiClose: 'Mandates signed / pitched today',
  roiHours: 'Hours recovered / week',
  roiExtra: 'Estimated extra mandates / month',
  roiRate: 'Modeled signature rate',
  roiHint: 'If delay ≤ 4 h, target rate 34%. Beyond that, the rate drops 2.5 pts per hour, floor 12%. Extra mandates compare that rate with the 34% target.',
  faqTitle: 'Agency questions',
  faq: [
    { q: 'Are seller contacts visible immediately?', a: 'No. Until the mandate is locked, the phone stays masked and WhatsApp opens without a number. That is the anti-circumvention lock.' },
    { q: 'What if the team API is closed?', a: 'The workspace falls back to the Atlas demo roster, with the same seat cap. No empty screen.' },
    { q: 'Is pipeline volume the raw stock?', a: 'No. It is weighted volume: price × stage probability × commission rate, converted to the selected currency.' }
  ],
  closeTitle: 'Move from preview to the real desk',
  closeLead: 'Create agency-director access, or open the demo workspace to continue the corridor.',
  workspaceEyebrow: 'Agency workspace',
  workspaceTitle: 'Atlas Partners desk',
  workspaceLead: 'Casablanca ↔ Dubai. Every KPI shows its formula. Every card has a next action.',
  demoBanner: 'Demo mode — team / pitches API is unauthenticated. Actions stay local and reversible.',
  apiBanner: 'Team data synced from /api/workspace/team.',
  navOverview: 'Control',
  navPipeline: 'Pipeline',
  navMandates: 'Mandates',
  navTeam: 'Team',
  navRoi: 'Seats & ROI',
  nbaEyebrow: 'Next best action',
  nbaMandates: 'verified seller mandates await your proposal — average signature rate 34% within 4 h.',
  nbaSla: 'files exceed their stage SLA. Clear the oldest before opening a new lead.',
  nbaVisit: 'viewings are booked. Confirm the slot and send the WhatsApp script.',
  nbaClosing: 'files sit at notary closing. Review the compromis before signature.',
  nbaCta: 'Handle now',
  kpiWeighted: 'Weighted pipeline volume',
  kpiWeightedHint: 'Σ (price × stage probability × commission %). Probabilities: lead 12%, pitch 22%, viewing 40%, offer 70%, closing 92%.',
  kpiSeats: 'Seat utilization',
  kpiSeatsHint: 'occupied seats / plan max_seats. An invited seat counts as occupied.',
  kpiSla: 'First-response SLA',
  kpiSlaHint: 'Average hours between lead arrival and first recorded response, on visible files.',
  kpiWin: 'Mandates won vs pitched',
  kpiWinHint: 'Accepted mandates ÷ proposals sent, history + current session.',
  marketAll: 'All markets',
  marketMa: 'Morocco',
  marketAe: 'UAE',
  pipelineTitle: 'Guided pipeline',
  pipelineLead: 'New lead → mandate pitched → viewing → offer / compromis → notary closing. Drag a card or advance in one click.',
  stages: {
    lead: 'New lead',
    pitched: 'Mandate pitched',
    visit: 'Viewing booked',
    offer: 'Offer / Compromis',
    closing: 'Notary closing'
  },
  advance: 'Advance',
  whatsapp: 'WhatsApp closer',
  masked: 'PII masked — mandate unlocked',
  unlocked: 'Mandate locked — contact open',
  assign: 'Owner',
  dropHere: 'Drop here',
  emptyColumn: 'No file — advance a card from the previous stage.',
  mandatesTitle: 'Seller mandate marketplace',
  mandatesLead: 'Homeowners from /vendre-express. Submit a commission and a marketing plan. Smart Estimate anchors the price.',
  verified: 'Verified seller',
  pendingKyc: 'KYC in review',
  waiting: 'Waiting',
  pitchesIn: 'pitches in',
  estimate: 'Smart Estimate',
  pitchCta: 'Write the proposal',
  pitchCommission: 'Commission %',
  pitchExclusive: 'Exclusivity (days)',
  pitchPlan: 'Marketing plan',
  pitchSend: 'Send proposal',
  pitchSent: 'Proposal recorded.',
  pitchDemo: 'API unauthenticated — proposal kept in demo.',
  pitchExists: 'A proposal already exists for this mandate.',
  pitchError: 'Could not send. Check commission and plan (8 characters min.).',
  pitchesInOne: 'pitch in',
  teamTitle: 'Roster and routing',
  teamLead: 'Invite up to the plan cap. Assign every lead. When full, open /tarifs.',
  invite: 'Invite a seat',
  inviteName: 'Name',
  inviteEmail: 'Email',
  inviteRole: 'Role',
  seatsFull: 'Seat cap reached.',
  inviteExists: 'This seat already exists.',
  inviteFailed: 'Invite failed. Check the email or the seat cap.',
  upgrade: 'Upgrade the plan',
  routing: 'Route open leads',
  unassigned: 'Unassigned',
  roles: { owner: 'Owner', manager: 'Manager', agent: 'Agent', assistant: 'Assistant' },
  hours: 'h',
  openWorkspace: 'Open the full workspace',
  createAccount: 'Create agency access'
};

const AR: AgencyCopy = {
  ...FR,
  metaTitle: 'مساحة الوكالة — تيڤيلا العقارية',
  metaDescription: 'مساحة وكالة تيڤيلا: مسار موجّه، وكالات بائعين موثّقة، مقاعد الفريق وعمولات مبرّرة المغرب ↔ الإمارات.',
  landingEyebrow: 'للوكالات',
  landingTitle: 'الممر التجاري',
  landingAccent: 'لوكالتك',
  landingLead:
    'كل وكالة بائع وكل مقعد وكل إغلاق يتبع مساراً واحداً: تأهيل، عرض، زيارة، وعد بالبيع، توقيع. المساحة تحسب، وتخفي جهات الاتصال حتى تثبيت الوكالة، وتدفع الفريق نحو الإجراء التالي.',
  landingCta: 'فتح مساحة الوكالة',
  landingPreview: 'تجربة المسار مباشرة',
  corridorTitle: 'من استقبال البائع إلى إغلاق الموثق',
  corridorLead: 'خمس محطات. بلا طريق مسدود. كل شاشة تقول ماذا بعد، ولماذا الرقم المعروض صحيح.',
  corridor: [
    { step: '01', title: 'وكالات موثّقة', body: 'ملفات /vendre-express تصل مع التقدير الذكي ومدة الانتظار وعدد العروض.' },
    { step: '02', title: 'عرض منظّم', body: 'نسبة العمولة والحصرية وخطة التسويق. البائع يقارن عروضاً لا كتيّبات.' },
    { step: '03', title: 'مسار مرجّح', body: 'الحجم المعروض = Σ (السعر × احتمال المرحلة × العمولة).' },
    { step: '04', title: 'المقاعد والتوزيع', body: 'لكل عميل مسؤول. عند امتلاء الخطة تُفتح /tarifs بدل التوقف الصامت.' },
    { step: '05', title: 'إغلاق موجّه', body: 'واتساب جاهز، جهات الاتصال مخفية حتى تثبيت الوكالة، ثم الموثق / دائرة الأراضي.' }
  ],
  previewEyebrow: 'معاينة تفاعلية',
  previewTitle: 'لوحة الوكالة قابلة للنقر قبل التسجيل',
  previewLead: 'حرّك صفقة، احسب المقاعد، قدّم عرض وكالة. المجاميع تُعاد حسابها أمامك.',
  calcTitle: 'حاسبة المقاعد',
  calcLead: 'وكالة برو = 5 مقاعد. إيليت = 15. تُقارن التكلفة الشهرية بعمولة واحدة مرجّحة.',
  calcSeats: 'المقاعد النشطة',
  calcDeals: 'صفقات / شهر',
  calcTicket: 'متوسط الصفقة (درهم مغربي)',
  calcCommission: 'متوسط العمولة',
  calcPlan: 'الخطة الموصى بها',
  planPro: 'وكالة برو · 5 مقاعد',
  planElite: 'وكالة إيليت · 15 مقعداً',
  calcRevenue: 'العمولة الشهرية الإجمالية',
  calcCost: 'اشتراك تيڤيلا',
  calcNet: 'المتبقي بعد الاشتراك',
  calcHint: 'المعادلة: الصفقات × التذكرة × العمولة. الاشتراك محوَّل من سعر الخطة بالدرهم المغربي.',
  roiTitle: 'محاكي زمن الاستجابة',
  roiLead: 'على تيڤيلا، 34٪ من الوكالات المعروضة خلال 4 ساعات تُوقَّع. المحاكي يعزل أثر زمن الاستجابة.',
  roiResponse: 'متوسط التأخير الحالي (ساعات)',
  roiClose: 'وكالات موقّعة / معروضة اليوم',
  roiHours: 'ساعات مستردة / أسبوع',
  roiExtra: 'وكالات إضافية تقديرية / شهر',
  roiRate: 'نسبة التوقيع النموذجية',
  roiHint: 'إذا كان التأخير ≤ 4 ساعات فالنسبة المستهدفة 34٪. بعدها تنخفض 2.5 نقطة لكل ساعة، بحد أدنى 12٪. الوكالات الإضافية تقارن هذه النسبة بهدف 34٪.',
  faqTitle: 'أسئلة الوكالة',
  faq: [
    { q: 'هل تظهر جهات اتصال البائع فوراً؟', a: 'لا. حتى تثبيت الوكالة يبقى الهاتف مخفياً ويُفتح واتساب بلا رقم.' },
    { q: 'ماذا لو كانت واجهة الفريق مغلقة؟', a: 'تنتقل المساحة إلى فريق أطلس التجريبي بنفس سقف المقاعد.' },
    { q: 'هل حجم المسار هو المخزون الخام؟', a: 'لا. هو الحجم المرجّح: السعر × احتمال المرحلة × نسبة العمولة.' }
  ],
  closeTitle: 'انتقل من المعاينة إلى المكتب الحقيقي',
  closeLead: 'أنشئ دخول مدير الوكالة، أو افتح مساحة العرض لمتابعة الممر.',
  workspaceEyebrow: 'مساحة الوكالة',
  workspaceTitle: 'مكتب أطلس بارتنرز',
  workspaceLead: 'الدار البيضاء ↔ دبي. كل مؤشر يعرض معادلته. كل بطاقة لها إجراء تالٍ.',
  demoBanner: 'وضع تجريبي — واجهة الفريق والعروض غير موثّقة. الإجراءات محلية وقابلة للعكس.',
  apiBanner: 'بيانات الفريق متزامنة من /api/workspace/team.',
  navOverview: 'القيادة',
  navPipeline: 'المسار',
  navMandates: 'الوكالات',
  navTeam: 'الفريق',
  navRoi: 'المقاعد والعائد',
  nbaEyebrow: 'الإجراء التالي',
  nbaMandates: 'وكالات بائعين موثّقة تنتظر عرضكم — متوسط التوقيع 34٪ خلال 4 ساعات.',
  nbaSla: 'ملفات تجاوزت زمن مرحلتها. عالجوا الأقدم قبل فتح عميل جديد.',
  nbaVisit: 'زيارات مبرمجة. أكّدوا الموعد وأرسلوا نص واتساب.',
  nbaClosing: 'ملفات عند إغلاق الموثق. راجعوا وعد البيع قبل التوقيع.',
  nbaCta: 'المعالجة الآن',
  kpiWeighted: 'حجم المسار المرجّح',
  kpiWeightedHint: 'Σ (السعر × احتمال المرحلة × العمولة). الاحتمالات: عميل 12٪، عرض 22٪، زيارة 40٪، عرض سعر 70٪، إغلاق 92٪.',
  kpiSeats: 'استخدام المقاعد',
  kpiSeatsHint: 'المقاعد المشغولة / الحد الأقصى للخطة. المقعد المدعو يُحتسب مشغولاً.',
  kpiSla: 'زمن أول استجابة',
  kpiSlaHint: 'متوسط الساعات بين وصول العميل وأول رد مسجّل.',
  kpiWin: 'وكالات رابحة / معروضة',
  kpiWinHint: 'الوكالات المقبولة ÷ العروض المرسلة، السجل + الجلسة الحالية.',
  marketAll: 'كل الأسواق',
  marketMa: 'المغرب',
  marketAe: 'الإمارات',
  pipelineTitle: 'مسار موجّه',
  pipelineLead: 'عميل جديد ← وكالة معروضة ← زيارة ← عرض / وعد ← إغلاق الموثق. اسحب البطاقة أو تقدّم بنقرة.',
  stages: {
    lead: 'عميل جديد',
    pitched: 'وكالة معروضة',
    visit: 'زيارة مبرمجة',
    offer: 'عرض / وعد بالبيع',
    closing: 'إغلاق الموثق'
  },
  advance: 'تقدّم',
  whatsapp: 'إغلاق واتساب',
  masked: 'بيانات مخفية — الوكالة غير مثبتة',
  unlocked: 'الوكالة مثبتة — الاتصال مفتوح',
  assign: 'المسؤول',
  dropHere: 'أفلت هنا',
  emptyColumn: 'لا ملف — قدّم بطاقة من المرحلة السابقة.',
  mandatesTitle: 'سوق وكالات البائعين',
  mandatesLead: 'ملّاك من /vendre-express. قدّموا عمولة وخطة تسويق. التقدير الذكي يثبّت السعر.',
  verified: 'بائع موثّق',
  pendingKyc: 'اعرف عميلك قيد المراجعة',
  waiting: 'قيد الانتظار',
  pitchesIn: 'عروض مستلمة',
  estimate: 'التقدير الذكي',
  pitchCta: 'كتابة العرض',
  pitchCommission: 'العمولة ٪',
  pitchExclusive: 'الحصرية (أيام)',
  pitchPlan: 'خطة التسويق',
  pitchSend: 'إرسال العرض',
  pitchSent: 'تم تسجيل العرض.',
  pitchDemo: 'الواجهة غير موثّقة — العرض محفوظ في الوضع التجريبي.',
  pitchExists: 'يوجد عرض مسبقاً على هذه الوكالة.',
  pitchError: 'تعذّر الإرسال. تحقق من العمولة والخطة (8 أحرف على الأقل).',
  pitchesInOne: 'عرض مستلم',
  teamTitle: 'الفريق والتوزيع',
  teamLead: 'ادعوا حتى سقف الخطة. وزّعوا كل عميل. عند الامتلاء افتحوا /tarifs.',
  invite: 'دعوة مقعد',
  inviteName: 'الاسم',
  inviteEmail: 'البريد',
  inviteRole: 'الدور',
  seatsFull: 'تم بلوغ سقف المقاعد.',
  inviteExists: 'هذا المقعد موجود مسبقاً.',
  inviteFailed: 'تعذّرت الدعوة. تحقق من البريد أو سقف المقاعد.',
  upgrade: 'ترقية الخطة',
  routing: 'توزيع العملاء المفتوحين',
  unassigned: 'غير معيّن',
  roles: { owner: 'مالك', manager: 'مدير', agent: 'وكيل', assistant: 'مساعد' },
  hours: 'س',
  openWorkspace: 'فتح المساحة الكاملة',
  createAccount: 'إنشاء دخول وكالة'
};

const TABLE: Record<DashLocale, AgencyCopy> = { fr: FR, en: EN, ar: AR };

export function agencyCopy(locale: string): AgencyCopy {
  return TABLE[asDashLocale(locale)];
}
