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
  signedOutBanner: string;
  connectedBanner: string;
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
  nbaEmpty: string;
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
  assign: string;
  dropHere: string;
  emptyColumn: string;
  emptyPipelineTitle: string;
  emptyPipelineBody: string;
  emptyPipelineCta: string;
  mandatesTitle: string;
  mandatesLead: string;
  verified: string;
  pendingKyc: string;
  waiting: string;
  pitchesIn: string;
  pitchesInOne: string;
  pitchCommission: string;
  pitchExclusive: string;
  pitchPlan: string;
  pitchSend: string;
  pitchSent: string;
  pitchExists: string;
  pitchError: string;
  actionUnauthorized: string;
  emptyMandatesTitle: string;
  emptyMandatesBody: string;
  emptyMandatesCta: string;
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
  emptyTeamTitle: string;
  emptyTeamBody: string;
  roles: Record<'owner' | 'manager' | 'agent' | 'assistant', string>;
  hours: string;
  seatStats: { open: string; reply: string; conv: string; overdue: string; noData: string };
  distributeTitle: string;
  distributeHint: string;
  distributeEmpty: string;
  distributeCta: string;
  distributeDone: string;
  distributeFailed: string;
  openWorkspace: string;
  createAccount: string;
  signInCta: string;
}

const FR: AgencyCopy = {
  metaTitle: 'Espace agence — Tivela Immobilier',
  metaDescription:
    'Workspace agence Tivela : pipeline guidé sur vos leads réels, mandats vendeurs vérifiés, sièges équipe et commissions justifiées Maroc ↔ Émirats.',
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
    { step: '01', title: 'Mandats vérifiés', body: 'Les dossiers /vendre-express arrivent avec délai d’attente réel et nombre de pitches déjà reçus.' },
    { step: '02', title: 'Pitch structuré', body: 'Commission %, exclusivité et plan marketing. Le vendeur compare des propositions, pas des plaquettes.' },
    { step: '03', title: 'Pipeline pondéré', body: 'Le volume affiché = Σ (budget × probabilité d’étape). Rien n’est un vanity metric.' },
    { step: '04', title: 'Sièges et équipe', body: 'Invitez vos collaborateurs jusqu’au plafond du plan. À saturation, le workspace ouvre /tarifs au lieu de bloquer.' },
    { step: '05', title: 'Closing guidé', body: 'WhatsApp prérempli, contacts masqués tant que le mandat n’est pas verrouillé, puis passage notaire / DLD.' }
  ],
  previewEyebrow: 'Exemple — aperçu interactif',
  previewTitle: 'Le dashboard agence, cliquable avant inscription',
  previewLead:
    'Exemple de parcours : les calculateurs ci-dessous sont réels et réagissent à vos réglages. Aucune donnée fictive n’est affichée — sans session, chaque section reste vide et guidée.',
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
    { q: 'Le workspace affiche-t-il des données d’exemple ?', a: 'Jamais. Chaque section ne lit que vos lignes réelles (sièges, mandats, leads, propositions). Sans session ou sans données, vous voyez un état vide guidé avec la prochaine action — jamais une ligne inventée.' },
    { q: 'Le volume pipeline est-il le stock brut ?', a: 'Non. C’est le volume pondéré : budget × probabilité d’étape, converti dans la devise choisie. Les seules lignes comptées sont vos leads réels.' }
  ],
  closeTitle: 'Passez de l’exemple au desk réel',
  closeLead: 'Créez l’accès directeur d’agence, ou explorez l’aperçu pour comprendre le corridor.',
  workspaceEyebrow: 'Workspace agence',
  workspaceTitle: 'Votre desk agence',
  workspaceLead: 'Maroc ↔ Émirats. Chaque KPI affiche sa formule et ne compte que vos lignes réelles. Chaque carte a une action suivante.',
  signedOutBanner:
    'Aperçu — connectez-vous pour afficher vos données réelles. Ce workspace n’invente aucune ligne : sans session, chaque section reste vide et guidée.',
  connectedBanner: 'Données réelles synchronisées — équipe, mandats, leads et propositions.',
  navOverview: 'Pilotage',
  navPipeline: 'Pipeline',
  navMandates: 'Mandats',
  navTeam: 'Équipe',
  navRoi: 'Sièges & ROI',
  nbaEyebrow: 'Prochaine action',
  nbaMandates: 'mandats vendeurs vérifiés attendent votre proposition.',
  nbaSla: 'dossiers dépassent le SLA de leur étape. Traitez le plus ancien avant d’ouvrir un nouveau lead.',
  nbaVisit: 'visites sont en cours. Confirmez l’horaire et envoyez le script WhatsApp.',
  nbaClosing: 'dossiers sont au closing. Relisez le compromis avant signature.',
  nbaEmpty: 'Aucune donnée réelle pour l’instant. On construit le chemin du client : capturez un lead, pitchez un mandat ou invitez un siège — la prochaine action apparaîtra ici.',
  nbaCta: 'Traiter maintenant',
  kpiWeighted: 'Volume pipeline pondéré',
  kpiWeightedHint: 'Σ (budget × probabilité d’étape) sur vos leads réels. Probabilités : lead 12 %, contact 22 %, visite 40 %, offre 70 %, closing 92 %.',
  kpiSeats: 'Utilisation des sièges',
  kpiSeatsHint: 'Sièges occupés / plafond du plan, depuis vos agency_seats réels. Un siège invité compte comme occupé.',
  kpiSla: 'Dossiers hors SLA',
  kpiSlaHint: 'Dossiers dont l’attente réelle (depuis created_at) dépasse la cible de leur étape.',
  kpiWin: 'Mandats gagnés / pitchés',
  kpiWinHint: 'Mandats acceptés ÷ propositions envoyées, calculé sur vos mandate_pitches réels.',
  marketAll: 'Tous marchés',
  marketMa: 'Maroc',
  marketAe: 'Émirats',
  pipelineTitle: 'Pipeline guidé',
  pipelineLead: 'Nouveau lead → premier contact → visite → offre qualifiée → closing. Chaque colonne reflète le statut réel de vos leads.',
  stages: {
    lead: 'Nouveau lead',
    pitched: 'Premier contact',
    visit: 'Visite',
    offer: 'Qualifié / Offre',
    closing: 'Clos'
  },
  advance: 'Avancer',
  whatsapp: 'WhatsApp',
  masked: 'Contact masqué — RGPD',
  assign: 'Suivi',
  dropHere: 'Déposer ici',
  emptyColumn: 'Aucun dossier dans cette étape.',
  emptyPipelineTitle: 'Votre pipeline est encore vide',
  emptyPipelineBody:
    'Les demandes arrivent des formulaires publics du site (concierge, brochure, RDV). Chaque lead capturé apparaîtra ici avec son statut réel — aucune ligne d’exemple.',
  emptyPipelineCta: 'Découvrir /vendre-express',
  mandatesTitle: 'Place des mandats vendeurs',
  mandatesLead: 'Mandats réels issus de seller_mandates. Soumettez une commission et un plan marketing.',
  verified: 'Vendeur vérifié',
  pendingKyc: 'Profil vendeur incomplet',
  waiting: 'En attente',
  pitchesIn: 'pitches reçus',
  pitchesInOne: 'pitch reçu',
  pitchCommission: 'Commission %',
  pitchExclusive: 'Exclusivité (jours)',
  pitchPlan: 'Plan marketing',
  pitchSend: 'Envoyer la proposition',
  pitchSent: 'Proposition enregistrée.',
  pitchExists: 'Une proposition existe déjà pour ce mandat.',
  pitchError: 'Envoi impossible. Vérifiez commission et plan (8 caractères min.).',
  actionUnauthorized: 'Connectez-vous pour effectuer cette action.',
  emptyMandatesTitle: 'Aucun mandat ouvert pour l’instant',
  emptyMandatesBody:
    'Les vendeurs publient via /vendre-express. Dès qu’un mandat réel arrive, il apparaît ici avec son délai d’attente et le nombre de pitches reçus.',
  emptyMandatesCta: 'Voir /vendre-express',
  teamTitle: 'Roster et invitations',
  teamLead: 'Invitez jusqu’au plafond du plan. Chaque siège listé est un agency_seat réel.',
  invite: 'Inviter un siège',
  inviteName: 'Nom',
  inviteEmail: 'E-mail',
  inviteRole: 'Rôle',
  seatsFull: 'Plafond de sièges atteint.',
  inviteExists: 'Ce siège existe déjà.',
  inviteFailed: 'Invitation impossible. Vérifiez l’e-mail ou le plafond.',
  upgrade: 'Augmenter le plan',
  emptyTeamTitle: 'Votre équipe n’a pas encore de siège',
  emptyTeamBody: 'Invitez un premier collaborateur : le siège apparaîtra dès l’invitation confirmée par l’API équipe.',
  roles: { owner: 'Propriétaire', manager: 'Manager', agent: 'Agent', assistant: 'Assistant' },
  hours: 'h',
  seatStats: {
    open: 'en cours',
    reply: 'réponse',
    conv: 'convers.',
    overdue: 'SLA dépassé',
    noData: 'Aucun lead assigné pour l’instant'
  },
  distributeTitle: 'Répartition des leads',
  distributeHint: 'Les leads sans porteur vont à l’agent actif le moins chargé (retards SLA pris en compte). Chaque arrivée est désormais distribuée automatiquement.',
  distributeEmpty: 'Tous les leads de l’agence ont un porteur.',
  distributeCta: 'Répartir maintenant',
  distributeDone: 'leads assignés.',
  distributeFailed: 'Répartition impossible pour l’instant.',
  openWorkspace: 'Ouvrir le workspace complet',
  createAccount: 'Créer un accès agence',
  signInCta: 'Créer mon accès'
};

const EN: AgencyCopy = {
  ...FR,
  metaTitle: 'Agency workspace — Tivela Immobilier',
  metaDescription:
    'Tivela agency workspace: guided pipeline on your real leads, verified seller mandates, team seats and justified commissions Morocco ↔ UAE.',
  landingEyebrow: 'For agencies',
  landingTitle: 'The commercial corridor of your',
  landingAccent: 'agency',
  landingLead:
    'Every seller mandate, seat and closing follows one path: qualify, pitch, visit, compromise, sign. The workspace computes, masks contacts until the mandate locks, and pushes the team to the next action.',
  landingCta: 'Open the agency workspace',
  landingPreview: 'Try the live pipeline',
  previewEyebrow: 'Example — interactive preview',
  previewTitle: 'The agency dashboard, clickable before signup',
  previewLead:
    'Example journey: the calculators below are real and react to your settings. No fictional data is displayed — without a session, every section stays empty and guided.',
  closeTitle: 'Move from the example to the real desk',
  closeLead: 'Create agency-director access, or explore the preview to understand the corridor.',
  workspaceTitle: 'Your agency desk',
  workspaceLead: 'Morocco ↔ UAE. Every KPI shows its formula and counts only your real rows. Every card has a next action.',
  signedOutBanner:
    'Preview — sign in to display your real data. This workspace never invents rows: without a session, every section stays empty and guided.',
  connectedBanner: 'Real data synced — team, mandates, leads and pitches.',
  navOverview: 'Control',
  navRoi: 'Seats & ROI',
  nbaEmpty: 'No real data yet. We build the client’s path: capture a lead, pitch a mandate or invite a seat — the next action will appear here.',
  kpiWeightedHint: 'Σ (budget × stage probability) over your real leads. Probabilities: lead 12%, contact 22%, viewing 40%, offer 70%, closing 92%.',
  kpiSeatsHint: 'Occupied seats / plan cap, from your real agency_seats. An invited seat counts as occupied.',
  kpiSla: 'Files past SLA',
  kpiSlaHint: 'Files whose real waiting time (since created_at) exceeds their stage target.',
  kpiWinHint: 'Accepted mandates ÷ proposals sent, computed on your real mandate_pitches.',
  pipelineLead: 'New lead → first contact → viewing → qualified offer → closing. Each column reflects the real status of your leads.',
  stages: {
    lead: 'New lead',
    pitched: 'First contact',
    visit: 'Viewing',
    offer: 'Qualified / Offer',
    closing: 'Closed'
  },
  masked: 'Contact masked — GDPR',
  assign: 'Follow-up',
  emptyColumn: 'No file at this stage.',
  emptyPipelineTitle: 'Your pipeline is still empty',
  emptyPipelineBody:
    'Requests arrive from the public site forms (concierge, brochure, booking). Every captured lead appears here with its real status — never a sample row.',
  emptyPipelineCta: 'Discover /vendre-express',
  mandatesTitle: 'Seller mandate marketplace',
  mandatesLead: 'Real mandates from seller_mandates. Submit a commission and a marketing plan.',
  pendingKyc: 'Seller profile incomplete',
  emptyMandatesTitle: 'No open mandate yet',
  emptyMandatesBody:
    'Sellers publish via /vendre-express. As soon as a real mandate arrives, it shows up here with its waiting time and pitches received.',
  emptyMandatesCta: 'See /vendre-express',
  teamTitle: 'Roster and invitations',
  teamLead: 'Invite up to the plan cap. Every listed seat is a real agency_seat.',
  emptyTeamTitle: 'Your team has no seat yet',
  emptyTeamBody: 'Invite a first collaborator: the seat appears as soon as the team API confirms the invitation.',
  roles: { owner: 'Owner', manager: 'Manager', agent: 'Agent', assistant: 'Assistant' },
  actionUnauthorized: 'Sign in to perform this action.',
  inviteFailed: 'Invite failed. Check the email or the seat cap.',
  seatsFull: 'Seat cap reached.',
  inviteExists: 'This seat already exists.',
  createAccount: 'Create agency access',
  signInCta: 'Create my access',
  hours: 'h',
  seatStats: {
    open: 'in progress',
    reply: 'reply',
    conv: 'conv.',
    overdue: 'SLA breached',
    noData: 'No lead assigned yet'
  },
  distributeTitle: 'Lead distribution',
  distributeHint: 'Unassigned leads go to the least-loaded active agent (SLA breaches weigh in). Every new lead is now distributed automatically.',
  distributeEmpty: 'Every agency lead has an owner.',
  distributeCta: 'Distribute now',
  distributeDone: 'leads assigned.',
  distributeFailed: 'Distribution unavailable right now.',
  navPipeline: 'Pipeline',
  navMandates: 'Mandates',
  navTeam: 'Team',
  nbaEyebrow: 'Next action',
  nbaMandates: 'verified seller mandates are waiting for your pitch.',
  nbaSla: 'files are past their stage SLA. Handle the oldest before opening a new lead.',
  nbaVisit: 'viewings are in progress. Confirm the time and send the WhatsApp script.',
  nbaClosing: 'files are at closing. Review the compromise before signature.',
  nbaCta: 'Handle now',
  kpiWeighted: 'Weighted pipeline volume',
  kpiSeats: 'Seat usage',
  kpiWin: 'Mandates won / pitched',
  marketAll: 'All markets',
  marketMa: 'Morocco',
  marketAe: 'UAE',
  pipelineTitle: 'Guided pipeline',
  advance: 'Advance',
  whatsapp: 'WhatsApp',
  dropHere: 'Drop here',
  verified: 'Verified seller',
  waiting: 'Waiting',
  pitchesIn: 'pitches received',
  pitchesInOne: 'pitch received',
  pitchCommission: 'Commission %',
  pitchExclusive: 'Exclusivity (days)',
  pitchPlan: 'Marketing plan',
  pitchSend: 'Send pitch',
  pitchSent: 'Pitch saved.',
  pitchExists: 'A pitch already exists for this mandate.',
  pitchError: 'Could not send. Check commission and plan (8 characters min.).',
  invite: 'Invite a seat',
  inviteName: 'Name',
  inviteEmail: 'Email',
  inviteRole: 'Role',
  upgrade: 'Upgrade plan',
  openWorkspace: 'Open the full workspace',
  corridorTitle: 'Corridor',
  corridorLead: 'One path from mandate to signature.',
  calcTitle: 'Seat calculator',
  calcLead: 'Estimate seats against your real pipeline.',
  calcSeats: 'Seats',
  calcDeals: 'Deals',
  calcTicket: 'Ticket',
  calcCommission: 'Commission',
  calcCost: 'Cost',
  calcRevenue: 'Revenue',
  calcNet: 'Net',
  calcPlan: 'Plan',
  calcHint: 'Indicative.',
  faqTitle: 'FAQ',
  roiTitle: 'ROI',
  roiLead: 'Indicative.',
  roiClose: 'Close',
  roiExtra: 'Extra',
  roiHint: 'Indicative.',
  roiHours: 'Hours',
  roiRate: 'Rate',
  roiResponse: 'Response',
  planElite: 'Elite',
  planPro: 'Pro',
  workspaceEyebrow: 'Agency workspace',
  corridor: [
    { step: '01', title: 'Verified mandates', body: 'Files from /vendre-express arrive with their real waiting time and the number of pitches already received.' },
    { step: '02', title: 'Structured pitch', body: 'Commission %, exclusivity and marketing plan. The seller compares proposals, not brochures.' },
    { step: '03', title: 'Weighted pipeline', body: 'Displayed volume = Σ (budget × stage probability). Nothing is a vanity metric.' },
    { step: '04', title: 'Seats and team', body: 'Invite your collaborators up to your plan limit. At saturation, the workspace opens /tarifs instead of blocking you.' },
    { step: '05', title: 'Guided closing', body: 'Pre-filled WhatsApp, contacts hidden until the mandate is locked, then the notary / DLD handover.' }
  ],
  faq: [
    { q: 'Are seller contacts visible right away?', a: 'No. Until the mandate is locked, the phone number stays hidden and WhatsApp is sent without a number. That is the anti-bypass lock.' },
    { q: 'Does the workspace show sample data?', a: 'Never. Each section reads only your real rows (seats, mandates, leads, proposals). Without a session or without data, you see a guided empty state with the next action — never an invented row.' },
    { q: 'Is the pipeline volume the raw stock?', a: 'No. It is the weighted volume: budget × stage probability, converted into the chosen currency. Only your real leads are counted.' }
  ],
};

const AR: AgencyCopy = {
  ...FR,
  metaTitle: 'مساحة الوكالة — تيڤيلا العقارية',
  metaDescription: 'مساحة وكالة تيڤيلا: مسار موجّه على عملائكم الحقيقيين، وكالات بائعين موثّقة، مقاعد الفريق وعمولات مبرّرة المغرب ↔ الإمارات.',
  landingEyebrow: 'للوكالات',
  landingTitle: 'الممر التجاري',
  landingAccent: 'لوكالتك',
  landingCta: 'فتح مساحة الوكالة',
  landingPreview: 'تجربة المسار مباشرة',
  previewEyebrow: 'مثال — معاينة تفاعلية',
  previewTitle: 'لوحة الوكالة قابلة للنقر قبل التسجيل',
  previewLead: 'مثال للمسار: الحاسبات أدناه حقيقية وتتفاعل مع إعداداتكم. لا تُعرض أي بيانات وهمية — بدون جلسة تبقى كل قسم فارغاً وموجَّهاً.',
  closeTitle: 'انتقلوا من المثال إلى المكتب الحقيقي',
  closeLead: 'أنشئوا دخول مدير الوكالة، أو استكشفوا المعاينة لفهم الممر.',
  workspaceEyebrow: 'مساحة الوكالة',
  workspaceTitle: 'مكتب وكالتكم',
  workspaceLead: 'المغرب ↔ الإمارات. كل مؤشر يعرض معادلته ولا يحسب سوى صفوفكم الحقيقية.',
  signedOutBanner: 'معاينة — سجّلوا الدخول لعرض بياناتكم الحقيقية. هذه المساحة لا تختلق أي سطر: بدون جلسة يبقى كل قسم فارغاً وموجَّهاً.',
  connectedBanner: 'بيانات حقيقية متزامنة — الفريق، الوكالات، العملاء والعروض.',
  navOverview: 'القيادة',
  navPipeline: 'المسار',
  navMandates: 'الوكالات',
  navTeam: 'الفريق',
  navRoi: 'المقاعد والعائد',
  nbaEyebrow: 'الإجراء التالي',
  nbaMandates: 'وكالات بائعين موثّقة تنتظر عرضكم.',
  nbaSla: 'ملفات تجاوزت زمن مرحلتها. عالجوا الأقدم أولاً.',
  nbaVisit: 'زيارات جارية. أكّدوا الموعد وأرسلوا نص واتساب.',
  nbaClosing: 'ملفات عند الإغلاق. راجعوا وعد البيع قبل التوقيع.',
  nbaEmpty: 'لا بيانات حقيقية بعد. نبني مسار العميل: سجّلوا عميلاً، قدّموا عرض وكالة أو ادعوا مقعداً — سيظهر الإجراء التالي هنا.',
  nbaCta: 'المعالجة الآن',
  kpiWeighted: 'حجم المسار المرجّح',
  kpiWeightedHint: 'Σ (الميزانية × احتمال المرحلة) على عملائكم الحقيقيين. الاحتمالات: عميل 12٪، تواصل 22٪، زيارة 40٪، عرض 70٪، إغلاق 92٪.',
  kpiSeats: 'استخدام المقاعد',
  kpiSeatsHint: 'المقاعد المشغولة / سقف الخطة، من مقاعدكم الحقيقية.',
  kpiSla: 'ملفات خارج زمن المرحلة',
  kpiSlaHint: 'ملفات تجاوز انتظارها الحقيقي (منذ الإنشاء) هدف مرحلتها.',
  kpiWin: 'وكالات رابحة / معروضة',
  kpiWinHint: 'الوكالات المقبولة ÷ العروض المرسلة، من عروضكم الحقيقية.',
  marketAll: 'كل الأسواق',
  marketMa: 'المغرب',
  marketAe: 'الإمارات',
  pipelineTitle: 'مسار موجّه',
  pipelineLead: 'عميل جديد ← أول تواصل ← زيارة ← عرض مؤهَّل ← إغلاق. كل عمود يعكس الحالة الحقيقية لعملائكم.',
  stages: {
    lead: 'عميل جديد',
    pitched: 'أول تواصل',
    visit: 'زيارة',
    offer: 'مؤهَّل / عرض',
    closing: 'مغلق'
  },
  advance: 'تقدّم',
  whatsapp: 'واتساب',
  masked: 'جهة الاتصال مخفية — حماية البيانات',
  assign: 'المتابعة',
  dropHere: 'أفلت هنا',
  emptyColumn: 'لا ملف في هذه المرحلة.',
  emptyPipelineTitle: 'مساركم فارغ بعد',
  emptyPipelineBody: 'تصل الطلبات من نماذج الموقع العامة. كل عميل مسجَّل يظهر هنا بحالته الحقيقية — بلا أي سطر مثالي.',
  emptyPipelineCta: 'اكتشاف /vendre-express',
  mandatesTitle: 'سوق وكالات البائعين',
  mandatesLead: 'وكالات حقيقية من seller_mandates. قدّموا عمولة وخطة تسويق.',
  verified: 'بائع موثّق',
  pendingKyc: 'ملف البائع غير مكتمل',
  waiting: 'قيد الانتظار',
  pitchesIn: 'عروض مستلمة',
  pitchesInOne: 'عرض مستلم',
  pitchCommission: 'العمولة ٪',
  pitchExclusive: 'الحصرية (أيام)',
  pitchPlan: 'خطة التسويق',
  pitchSend: 'إرسال العرض',
  pitchSent: 'تم تسجيل العرض.',
  pitchExists: 'يوجد عرض مسبقاً على هذه الوكالة.',
  pitchError: 'تعذّر الإرسال. تحقق من العمولة والخطة (8 أحرف على الأقل).',
  actionUnauthorized: 'سجّلوا الدخول لتنفيذ هذا الإجراء.',
  emptyMandatesTitle: 'لا وكالات مفتوحة بعد',
  emptyMandatesBody: 'ينشر البائعون عبر /vendre-express. حالما تصل وكالة حقيقية تظهر هنا مع مدة الانتظار وعدد العروض.',
  emptyMandatesCta: 'رؤية /vendre-express',
  teamTitle: 'الفريق والدعوات',
  teamLead: 'ادعوا حتى سقف الخطة. كل مقعد معروض مقعد حقيقي.',
  invite: 'دعوة مقعد',
  inviteName: 'الاسم',
  inviteEmail: 'البريد',
  inviteRole: 'الدور',
  seatsFull: 'تم بلوغ سقف المقاعد.',
  inviteExists: 'هذا المقعد موجود مسبقاً.',
  inviteFailed: 'تعذّرت الدعوة. تحقق من البريد أو السقف.',
  upgrade: 'ترقية الخطة',
  emptyTeamTitle: 'لا مقعد في فريقكم بعد',
  emptyTeamBody: 'ادعوا أول زميل: يظهر المقعد حالما تؤكد واجهة الفريق الدعوة.',
  roles: { owner: 'مالك', manager: 'مدير', agent: 'وكيل', assistant: 'مساعد' },
  hours: 'س',
  seatStats: {
    open: 'قيد المعالجة',
    reply: 'الرد',
    conv: 'تحويل',
    overdue: 'تجاوز مهلة الرد',
    noData: 'لا عميل مُسنَد بعد'
  },
  distributeTitle: 'توزيع العملاء',
  distributeHint: 'العملاء غير المُسنَدين يذهبون إلى الوكيل النشط الأقل عبئًا (مع مراعاة تجاوزات مهلة الرد). كل عميل جديد يُوزَّع تلقائيًا الآن.',
  distributeEmpty: 'كل عملاء الوكالة لهم مسؤول.',
  distributeCta: 'وزّع الآن',
  distributeDone: 'عميلًا أُسندوا.',
  distributeFailed: 'تعذّر التوزيع حاليًا.',
  openWorkspace: 'فتح المساحة الكاملة',
  createAccount: 'إنشاء دخول وكالة',
  signInCta: 'إنشاء دخولي',
  corridorTitle: 'من وصول البائع إلى التوقيع لدى الموثق',
  corridorLead: 'خمس محطات. لا طريق مسدود. كل شاشة تخبرك بما يجب فعله تاليًا، ولماذا الرقم المعروض صحيح.',
  corridor: [
    { step: '01', title: 'تفويض موثّق', body: 'تصل ملفات /vendre-express مع مدة الانتظار الحقيقية وعدد العروض المستلمة سابقًا.' },
    { step: '02', title: 'عرض منظم', body: 'نسبة العمولة، التفرد، وخطة التسويق. البائع يقارن العروض لا المطويات.' },
    { step: '03', title: 'خط موزون', body: 'الحجم المعروض = مجموع (الميزانية × احتمال المرحلة). لا مكان هنا لمقاييس الشكل.' },
    { step: '04', title: 'المقاعد والفريق', body: 'ادعُ زملاءك حتى سقف خطتك. عند بلوغ السقف يفتح فضاء العمل صفحة /tarifs بدل أن يحجبك.' },
    { step: '05', title: 'إغلاق موجّه', body: 'رسالة واتساب جاهزة، وجهات اتصال مخفية ما دام التفويض غير مثبّت، ثم المرور إلى الموثق أو دائرة الأراضي والأملاك.' }
  ],
  faqTitle: 'أسئلة الوكالات',
  faq: [
    { q: 'هل تظهر جهات اتصال البائعين فورًا؟', a: 'لا. ما دام التفويض غير مثبّت يبقى رقم الهاتف مخفيًا وتُرسل رسالة واتساب بدون رقم. هذا هو القفل الذي يمنع تجاوز المنصة.' },
    { q: 'هل يعرض فضاء العمل بيانات تجريبية؟', a: 'أبدًا. كل قسم يقرأ سطورك الحقيقية فقط (المقاعد، التفويضات، الطلبات، العروض). بدون جلسة أو بدون بيانات ترى حالة فارغة موجّهة مع الخطوة التالية — وليس سطرًا مختلقًا أبدًا.' },
    { q: 'هل حجم الخط هو المخزون الخام؟', a: 'لا. إنه الحجم الموزون: الميزانية × احتمال المرحلة، محوّلًا إلى العملة المختارة. لا تُحتسب إلا طلباتك الحقيقية.' }
  ],
  calcTitle: 'حاسبة المقاعد',
  calcLead: 'وكالة Pro = 5 مقاعد. Elite = 15. تُقارن التكلفة الشهرية بعمولة موزونة واحدة.',
  calcSeats: 'المقاعد النشطة',
  calcDeals: 'صفقات / شهر',
  calcTicket: 'متوسط الصفقة (درهم)',
  calcCommission: 'متوسط العمولة',
  calcRevenue: 'العمولة الإجمالية الشهرية',
  calcCost: 'اشتراك تيڤيلا',
  calcNet: 'الصافي بعد الاشتراك',
  calcPlan: 'الخطة الموصى بها',
  calcHint: 'الصيغة: الصفقات × حجم الصفقة × العمولة. يُحوَّل الاشتراك من سعر الخطة بالدرهم.',
  planPro: 'وكالة Pro · 5 مقاعد',
  planElite: 'وكالة Elite · 15 مقاعد',
  roiTitle: 'محاكي مدة الاستجابة',
  roiLead: 'على تيڤيلا، 34 % من التفويضات المعروضة خلال أقل من 4 ساعات تُوقَّع. يعزل المحاكي أثر مدة الاستجابة، ولا يعد بوعد تجاري.',
  roiResponse: 'متوسط مدة استجابتك الحالية (ساعات)',
  roiHours: 'الساعات المسترجعة / أسبوع',
  roiRate: 'معدل التوقيع الممثل',
  roiClose: 'تفويضات موقّعة / معروضة اليوم',
  roiExtra: 'تفويضات إضافية مقدّرة / شهر',
  roiHint: 'عند مدة ≤ 4 ساعات، المعدل المستهدف 34 %. بعدها ينقص المعدل 2,5 نقطة كل ساعة، بحد أدنى 12 %. تقارن التفويضات الإضافية هذا المعدل بالهدف 34 %.',
};

const TABLE: Record<DashLocale, AgencyCopy> = { fr: FR, en: EN, ar: AR };

export function agencyCopy(locale: string): AgencyCopy {
  return TABLE[asDashLocale(locale)];
}
