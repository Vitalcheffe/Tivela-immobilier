import type { BuyerIntent, BuyerLocale, BuyerTypology, VisitMode } from './model';
import { asBuyerLocale } from './model';

export interface BuyerCopy {
  metaWorkspaceTitle: string;
  metaWorkspaceDescription: string;
  metaProspectTitle: string;
  metaProspectDescription: string;
  metaGatewayTitle: string;
  metaGatewayDescription: string;
  brand: string;
  demo: string;
  preview: string;
  backSite: string;
  openFull: string;
  signup: string;
  login: string;
  localeFr: string;
  corridorEyebrow: string;
  corridorTitle: string;
  corridorAccent: string;
  corridorLead: string;
  steps: [string, string, string, string];
  stepHints: [string, string, string, string];
  next: string;
  back: string;
  intent: string;
  intents: Record<BuyerIntent, string>;
  hubs: string;
  budget: string;
  minYield: string;
  typology: string;
  allTypes: string;
  types: Record<BuyerTypology, string>;
  matching: string;
  noMatch: string;
  addShortlist: string;
  removeShortlist: string;
  compare: string;
  compareLead: string;
  compareEmpty: string;
  emptyEyebrow: string;
  emptyTitle: string;
  emptyLead: string;
  emptyName: string;
  emptyPhone: string;
  emptyProject: string;
  emptyCta: string;
  emptyNeed: string;
  emptySent: string;
  emptyError: string;
  emptyMarketTitle: string;
  emptyMarketBody: string;
  emptyMarketCta: string;
  metric: string;
  priceSqm: string;
  netYield: string;
  totalCost: string;
  fees: string;
  goldenVisa: string;
  goldenVisaYes: string;
  goldenVisaNo: string;
  taxNoteMa: string;
  taxNoteAe: string;
  assumptions: string;
  financeTitle: string;
  financeLead: string;
  downPayment: string;
  currency: string;
  monthly: string;
  cashNeeded: string;
  cashOnCash: string;
  rateNote: string;
  years: string;
  visitTitle: string;
  visitLead: string;
  visitMode: string;
  modes: Record<VisitMode, string>;
  visitName: string;
  visitPhone: string;
  visitWhen: string;
  requestVisit: string;
  visitSent: string;
  visitFailed: string;
  visitNeed: string;
  alertTitle: string;
  alertLead: string;
  saveAlert: string;
  alertSaved: string;
  alertSavedServer: string;
  alertNeedAccount: string;
  selectedAsset: string;
  useForFinance: string;
  visaBadge: string;
  pickAsset: string;
  occupancy: string;
  charges: string;
  tax: string;
  netIncome: string;
  closing: string;
  closingLead: string;
  prospectEyebrow: string;
  prospectBefore: string;
  prospectAccent: string;
  prospectAfter: string;
  prospectLead: string;
  prospectCta: string;
  prospectSecondary: string;
  pathTitle: string;
  pathAccent: string;
  pathLead: string;
  pathItems: { title: string; body: string }[];
  proofTitle: string;
  proofItems: { title: string; body: string }[];
  previewTitle: string;
  previewLead: string;
  gatewayEyebrow: string;
  gatewayBefore: string;
  gatewayAccent: string;
  gatewayLead: string;
  gatewayOpen: string;
  gatewayAccount: string;
  personas: {
    id: string;
    title: string;
    body: string;
    href: string;
    signupRole: string;
    photo: string;
  }[];
  redirecting: string;
  wizardTitle: string;
  wizardLead: string;
  wizardStepWhere: string;
  wizardStepWhat: string;
  wizardStepHowMuch: string;
  wizardCity: string;
  wizardZones: string;
  wizardZonesHint: string;
  wizardUsage: string;
  wizardUsageReside: string;
  wizardUsageInvest: string;
  wizardType: string;
  wizardBudgetMode: string;
  wizardBudgetTotal: string;
  wizardBudgetMonthly: string;
  wizardMonthly: string;
  wizardDown: string;
  wizardBudgetPlaceholder: string;
  wizardSkip: string;
  wizardNext: string;
  wizardDone: string;
  wizardVoici: string;
  wizardVoiciLead: string;
  wizardAlertOn: string;
  wizardMedian: string;
  wizardEnter: string;
}

const FR: BuyerCopy = {
  metaWorkspaceTitle: 'Espace acheteur & investisseur — Tivela',
  metaWorkspaceDescription:
    'Corridor d’acquisition Maroc ↔ Émirats : shortlist, rendement net, financement, Golden Visa et visites privées.',
  metaProspectTitle: 'Acheter et investir au Maroc et aux Émirats — Tivela',
  metaProspectDescription:
    'Pour acheteurs et investisseurs : comparer Casablanca, Marrakech, Rabat, Tanger, Agadir et Dubaï, rendement net, frais et Golden Visa.',
  metaGatewayTitle: 'Quel est votre profil ? — Tivela',
  metaGatewayDescription: 'Choisissez votre espace Tivela : agence, agent indépendant, propriétaire, promoteur ou acheteur.',
  brand: 'Tivela',
  demo: 'Démo guidée',
  preview: 'Aperçu interactif',
  backSite: 'Retour au site',
  openFull: 'Ouvrir l’espace complet',
  signup: 'Créer un compte acheteur',
  login: 'Connexion',
  localeFr: 'FR',
  corridorEyebrow: 'Corridor d’acquisition',
  corridorTitle: 'De vos critères',
  corridorAccent: 'jusqu’au closing',
  corridorLead:
    'Quatre étapes. Chaque chiffre est justifié : prix au m², rendement net après charges et fiscalité locale, coût total d’acquisition, cash réellement immobilisé.',
  steps: ['Critères & Budget', 'Shortlist & Rendement Net', 'Financement / Golden Visa', 'Visites Privées & Closing'],
  stepHints: [
    'Intention, hubs, plafond, typologie et rendement plancher.',
    'Comparer Maroc et Émirats sur le coût réel, pas seulement le prix affiché.',
    'Apport, devise, mensualité, cash-on-cash et seuil Golden Visa 2 M AED.',
    'Visite privée ou visio WhatsApp, puis alerte off-market discrète.'
  ],
  next: 'Continuer',
  back: 'Retour',
  intent: 'Intention',
  intents: { residence: 'Résidence', yield: 'Rendement locatif', 'golden-visa': 'Golden Visa' },
  hubs: 'Hubs',
  budget: 'Budget maximum',
  minYield: 'Rendement net minimum',
  typology: 'Typologie',
  allTypes: 'Tous les types',
  types: { villa: 'Villa', apartment: 'Appartement', penthouse: 'Penthouse', riad: 'Riad' },
  matching: 'Biens alignés',
  noMatch: 'Aucun bien ne passe ces filtres. Élargissez le budget, les hubs ou le rendement plancher.',
  addShortlist: 'Ajouter à la shortlist',
  removeShortlist: 'Retirer',
  compare: 'Comparateur Maroc ↔ Émirats',
  compareLead:
    'Côte à côte : prix/m², rendement net après charges et impôts, coût total d’acquisition. Au Maroc, enveloppe notaire 6,6 %. À Dubaï, DLD 4 %. À Abu Dhabi, ADM 2 %. Aux Émirats, 0 % d’impôt personnel sur les loyers.',
  compareEmpty: 'Ajoutez des biens à la shortlist pour lancer la comparaison.',
  emptyEyebrow: 'Collection privée',
  emptyTitle: 'La collection s’ouvre avec les premiers mandats',
  emptyLead:
    'Aucun bien public n’est encore en ligne — la collection s’ouvrira avec les premiers mandats réels. Décrivez votre projet : budget, hubs, intention. Le desk Tivela vous alerte dès qu’un bien correspond.',
  emptyName: 'Nom',
  emptyPhone: 'WhatsApp',
  emptyProject: 'Votre projet — budget, ville, intention',
  emptyCta: 'Envoyer mon brief',
  emptyNeed: 'Indiquez un nom et un WhatsApp.',
  emptySent: 'Brief enregistré. Le desk Tivela revient vers vous.',
  emptyError: 'Envoi impossible pour le moment. Réessayez dans un instant.',
  emptyMarketTitle: 'En attendant, lisez le marché',
  emptyMarketBody: 'Médianes de zone, dynamiques de quartier et repères de rendement sur les deux rives du corridor.',
  emptyMarketCta: 'Explorer l’intelligence de marché',
  metric: 'Indicateur',
  priceSqm: 'Prix / m²',
  netYield: 'Rendement net / coût total',
  totalCost: 'Coût total d’acquisition',
  fees: 'Frais d’entrée',
  goldenVisa: 'Golden Visa',
  goldenVisaYes: 'Seuil 2 M AED atteint',
  goldenVisaNo: 'Sous le seuil 2 M AED',
  taxNoteMa: 'Maroc : IR locatif indicatif après abattement 40 %, taux 20 %.',
  taxNoteAe: 'Émirats : 0 % d’impôt personnel sur les revenus locatifs.',
  assumptions: 'Frais et fiscalité indicatifs — notaire Maroc 6,6 %, DLD Dubaï 4 % + trustee, ADM 2 %. Aucun conseil fiscal ou juridique. Les biens affichés sont les mandats réels publiés sur Tivela.',
  financeTitle: 'Financement & cash réellement nécessaire',
  financeLead: 'Faites glisser l’apport et changez de devise. Mensualité et cash-on-cash se recalculent immédiatement.',
  downPayment: 'Apport',
  currency: 'Devise',
  monthly: 'Mensualité',
  cashNeeded: 'Cash total à mobiliser',
  cashOnCash: 'Cash-on-cash',
  rateNote: 'Taux indicatifs : 4,70 % MAD · 4,25 % AED · 3,60 % EUR. Durée 20 ans. Les frais d’entrée restent cash.',
  years: '20 ans',
  visitTitle: 'Visites privées',
  visitLead: 'Demandez une visite sur place ou une visite live WhatsApp, en un geste.',
  visitMode: 'Format',
  modes: { 'in-person': 'Visite privée sur place', 'whatsapp-video': 'Visite live WhatsApp' },
  visitName: 'Nom',
  visitPhone: 'WhatsApp',
  visitWhen: 'Créneau souhaité',
  requestVisit: 'Demander la visite',
  visitSent: 'Demande enregistrée. Un desk Tivela confirme le créneau.',
  visitFailed: 'Envoi impossible pour le moment. Vérifiez votre connexion et réessayez.',
  visitNeed: 'Indiquez un nom, un WhatsApp et un bien.',
  alertTitle: 'Alerte off-market',
  alertLead: 'Critères discrets : hub, budget, rendement minimum, typologie. Rien n’est publié.',
  saveAlert: 'Enregistrer l’alerte',
  alertSaved: 'Alerte enregistrée sur cet appareil.',
  alertSavedServer: 'Alerte active : vous serez prévenu par e-mail dès qu’un bien correspondant est publié.',
  alertNeedAccount: 'Pour activer l’alerte sur tous vos appareils, connectez-vous ou créez un compte acheteur.',
  selectedAsset: 'Bien retenu',
  useForFinance: 'Utiliser pour le financement',
  visaBadge: 'Golden Visa 2 M AED',
  pickAsset: 'Choisissez un bien de la shortlist pour le financement.',
  occupancy: 'Occupation',
  charges: 'Charges annuelles',
  tax: 'Fiscalité locative',
  netIncome: 'Revenu net annuel',
  closing: 'Closing',
  closingLead:
    'Une fois la visite faite, le desk prépare l’offre, le KYC et le calendrier notaire ou DLD. Vous restez décisionnaire à chaque cran.',
  prospectEyebrow: 'Acheteurs & investisseurs',
  prospectBefore: 'Comparer le Maroc et les Émirats',
  prospectAccent: 'sur le rendement net,',
  prospectAfter: 'pas sur la brochure.',
  prospectLead:
    'Un espace unique pour poser vos critères, shortlister des villas et appartements de Casablanca à Dubaï, voir le cash réellement nécessaire, puis demander une visite privée.',
  prospectCta: 'Entrer dans l’espace acheteur',
  prospectSecondary: 'Créer mon compte',
  pathTitle: 'Nous construisons',
  pathAccent: 'votre route',
  pathLead:
    'Vous voulez passer d’un budget à une clé. Le corridor vous fait passer par les points où Tivela est fort : double hub, coût total, Golden Visa, visite privée.',
  pathItems: [
    { title: 'Critères lisibles', body: 'Intention, hubs, plafond et rendement plancher. La shortlist se réduit sans bruit.' },
    { title: 'Comparaison honnête', body: 'Prix/m², charges, fiscalité locale et frais d’entrée. Un 6 % brut à Dubaï n’est pas un 6 % net au Maroc.' },
    { title: 'Cash avant signature', body: 'Apport, frais, mensualité et cash-on-cash dans la devise où vous raisonnez.' },
    { title: 'Visite puis closing', body: 'Sur place ou en visio WhatsApp. Ensuite seulement, offre, KYC et calendrier.' }
  ],
  proofTitle: 'Ce que l’espace calcule pour vous',
  proofItems: [
    { title: '6,6 % Maroc', body: 'Enveloppe notaire indicative, alignée sur le simulateur Tivela autour d’un million de dirhams.' },
    { title: '4 % DLD · 2 % ADM', body: 'Frais d’enregistrement acheteur à Dubaï et Abu Dhabi, trustee Dubaï en sus.' },
    { title: '0 % loyer EAU', body: 'Pas d’impôt personnel sur les loyers. Les charges de copropriété restent déduites.' },
    { title: 'Golden Visa 2 M AED', body: 'Badge automatique dès que le prix converti atteint le seuil fédéral, sous conditions d’enregistrement.' }
  ],
  previewTitle: 'Le tableau de bord, déjà utilisable',
  previewLead: 'Manipulez les quatre étapes ici. L’espace complet reprend les mêmes calculs, sans changer de logique.',
  gatewayEyebrow: 'Espace Tivela',
  gatewayBefore: 'Quel est votre',
  gatewayAccent: 'profil',
  gatewayLead:
    'Chaque métier a sa page et son espace. Choisissez le vôtre pour voir le parcours, puis entrer dans le tableau de bord dédié.',
  gatewayOpen: 'Voir le parcours',
  gatewayAccount: 'Créer le compte',
  personas: [
    {
      id: 'agency',
      title: 'Agence',
      body: 'Mandats, équipe, pipeline et reporting multi-villes.',
      href: '/pour-agences',
      signupRole: 'agency_owner',
      photo: '/media/editorial/interior-lounge.jpg'
    },
    {
      id: 'agent',
      title: 'Agent indépendant',
      body: 'Portefeuille, visites, commissions et matching acheteurs.',
      href: '/pour-agents',
      signupRole: 'agent',
      photo: '/media/editorial/villa-horizon.webp'
    },
    {
      id: 'owner',
      title: 'Propriétaire',
      body: 'Estimer, choisir un canal de vente, suivre les offres.',
      href: '/pour-proprietaires',
      signupRole: 'seller',
      photo: '/media/editorial/villa-pool-modern.jpg'
    },
    {
      id: 'developer',
      title: 'Promoteur',
      body: 'Programmes, stocks, rythme de commercialisation.',
      href: '/pour-promoteurs',
      signupRole: 'developer',
      photo: '/media/editorial/dubai-skyline.jpg'
    },
    {
      id: 'buyer',
      title: 'Acheteur / Investisseur',
      body: 'Shortlist Maroc ↔ Émirats, rendement net, financement, visites.',
      href: '/pour-acheteurs',
      signupRole: 'buyer',
      photo: '/media/editorial/villa-white-pool.jpg'
    }
  ],
  redirecting: 'Ouverture de votre espace…',
  wizardTitle: '3 questions, 30 secondes',
  wizardLead: 'Votre espace se règle sur vous : vos quartiers, votre projet, votre budget. Tout est skippable.',
  wizardStepWhere: 'Où',
  wizardStepWhat: 'Quoi',
  wizardStepHowMuch: 'Combien',
  wizardCity: 'Votre ville',
  wizardZones: 'Vos quartiers',
  wizardZonesHint: 'Médiane au m² — sélectionnez ce qui vous intéresse.',
  wizardUsage: 'Votre projet',
  wizardUsageReside: 'Y résider',
  wizardUsageInvest: 'Investir',
  wizardType: 'Type de bien',
  wizardBudgetMode: 'Votre budget',
  wizardBudgetTotal: 'Budget total',
  wizardBudgetMonthly: 'Mensualité + apport',
  wizardMonthly: 'Mensualité visée',
  wizardDown: 'Apport disponible',
  wizardBudgetPlaceholder: 'ex. 1 500 000',
  wizardSkip: 'Passer',
  wizardNext: 'Continuer',
  wizardDone: 'Voir mon espace',
  wizardVoici: 'Voici votre espace',
  wizardVoiciLead: 'Déjà actif grâce à vos réponses :',
  wizardAlertOn: 'Alerte activée — vous serez prévenu dès qu’un bien correspond.',
  wizardMedian: 'Médiane au m²',
  wizardEnter: 'Entrer dans mon espace'
};

const EN: BuyerCopy = {
  ...FR,
  metaWorkspaceTitle: 'Buyer & investor workspace — Tivela',
  metaWorkspaceDescription:
    'Morocco ↔ UAE acquisition corridor: shortlist, net yield, financing, Golden Visa and private viewings.',
  metaProspectTitle: 'Buy and invest in Morocco and the UAE — Tivela',
  metaProspectDescription:
    'For buyers and investors: compare Casablanca, Marrakesh, Rabat, Tangier, Agadir and Dubai on net yield, fees and Golden Visa.',
  metaGatewayTitle: 'What is your profile? — Tivela',
  metaGatewayDescription: 'Choose your Tivela space: agency, independent agent, homeowner, developer or buyer.',
  demo: 'Guided demo',
  preview: 'Interactive preview',
  backSite: 'Back to site',
  openFull: 'Open the full workspace',
  signup: 'Create a buyer account',
  login: 'Sign in',
  corridorEyebrow: 'Acquisition corridor',
  corridorTitle: 'From your criteria',
  corridorAccent: 'through to closing',
  corridorLead:
    'Four steps. Every figure is justified: price per m², net yield after charges and local tax, total acquisition cost, cash actually tied up.',
  steps: ['Criteria & Budget', 'Shortlist & Net Yield', 'Financing / Golden Visa', 'Private Viewings & Closing'],
  stepHints: [
    'Intent, hubs, ceiling, typology and yield floor.',
    'Compare Morocco and the UAE on true cost, beyond the asking price.',
    'Down payment, currency, monthly payment, cash-on-cash and the AED 2M Golden Visa line.',
    'Private in-person or WhatsApp live viewing, then a discreet off-market alert.'
  ],
  next: 'Continue',
  back: 'Back',
  intent: 'Intent',
  intents: { residence: 'Residence', yield: 'Rental yield', 'golden-visa': 'Golden Visa' },
  hubs: 'Hubs',
  budget: 'Maximum budget',
  minYield: 'Minimum net yield',
  typology: 'Typology',
  allTypes: 'All types',
  types: { villa: 'Villa', apartment: 'Apartment', penthouse: 'Penthouse', riad: 'Riad' },
  matching: 'Aligned assets',
  noMatch: 'No asset clears these filters. Widen budget, hubs or the yield floor.',
  addShortlist: 'Add to shortlist',
  removeShortlist: 'Remove',
  compare: 'Morocco ↔ UAE comparator',
  compareLead:
    'Side by side: price/m², net yield after charges and tax, total acquisition cost. Morocco notary envelope 6.6%. Dubai DLD 4%. Abu Dhabi ADM 2%. UAE personal rental tax 0%.',
  compareEmpty: 'Add assets to the shortlist to start the comparison.',
  emptyEyebrow: 'Private collection',
  emptyTitle: 'The collection opens with its first mandates',
  emptyLead:
    'No public listing is live yet — the collection opens with the first real mandates. Describe your project: budget, hubs, intent. The Tivela desk alerts you as soon as a matching property arrives.',
  emptyName: 'Name',
  emptyPhone: 'WhatsApp',
  emptyProject: 'Your project — budget, city, intent',
  emptyCta: 'Send my brief',
  emptyNeed: 'Add a name and a WhatsApp number.',
  emptySent: 'Brief saved. The Tivela desk comes back to you.',
  emptyError: 'Could not send right now. Try again in a moment.',
  emptyMarketTitle: 'Meanwhile, read the market',
  emptyMarketBody: 'Zone medians, neighbourhood dynamics and yield benchmarks on both sides of the corridor.',
  emptyMarketCta: 'Explore market intelligence',
  metric: 'Metric',
  priceSqm: 'Price / m²',
  netYield: 'Net yield / total cost',
  totalCost: 'Total acquisition cost',
  fees: 'Entry fees',
  goldenVisa: 'Golden Visa',
  goldenVisaYes: 'AED 2M threshold met',
  goldenVisaNo: 'Below the AED 2M threshold',
  taxNoteMa: 'Morocco: indicative rental IR after 40% allowance, 20% rate.',
  taxNoteAe: 'UAE: 0% personal tax on rental income.',
  assumptions: 'Indicative fees and tax — Morocco notary 6.6%, Dubai DLD 4% + trustee, ADM 2%. Not tax or legal advice. The assets shown are the real mandates published on Tivela.',
  financeTitle: 'Financing & cash actually required',
  financeLead: 'Move the down payment and switch currency. Monthly payment and cash-on-cash update immediately.',
  downPayment: 'Down payment',
  currency: 'Currency',
  monthly: 'Monthly payment',
  cashNeeded: 'Total cash to mobilise',
  cashOnCash: 'Cash-on-cash',
  rateNote: 'Indicative rates: 4.70% MAD · 4.25% AED · 3.60% EUR. 20-year term. Entry fees stay in cash.',
  years: '20 years',
  visitTitle: 'Private viewings',
  visitLead: 'Request an in-person viewing or a WhatsApp live tour in one gesture.',
  visitMode: 'Format',
  modes: { 'in-person': 'Private in-person viewing', 'whatsapp-video': 'WhatsApp live viewing' },
  visitName: 'Name',
  visitPhone: 'WhatsApp',
  visitWhen: 'Preferred slot',
  requestVisit: 'Request the viewing',
  visitSent: 'Request saved. A Tivela desk confirms the slot.',
  visitFailed: 'Could not send right now. Check your connection and try again.',
  visitNeed: 'Add a name, a WhatsApp number and an asset.',
  alertTitle: 'Off-market alert',
  alertLead: 'Discreet criteria: hub, budget, minimum yield, typology. Nothing is published.',
  saveAlert: 'Save the alert',
  alertSaved: 'Alert saved on this device.',
  alertSavedServer: 'Alert active: you will be emailed as soon as a matching home is published.',
  alertNeedAccount: 'To activate the alert on all your devices, sign in or create a buyer account.',
  selectedAsset: 'Selected asset',
  useForFinance: 'Use for financing',
  visaBadge: 'Golden Visa AED 2M',
  pickAsset: 'Choose a shortlisted asset to model financing.',
  occupancy: 'Occupancy',
  charges: 'Annual charges',
  tax: 'Rental tax',
  netIncome: 'Annual net income',
  closing: 'Closing',
  closingLead:
    'After the viewing, the desk prepares the offer, KYC and the notary or DLD calendar. You remain the decision-maker at every step.',
  prospectEyebrow: 'Buyers & investors',
  prospectBefore: 'Compare Morocco and the UAE',
  prospectAccent: 'on net yield,',
  prospectAfter: 'beyond the brochure.',
  prospectLead:
    'One space to set criteria, shortlist villas and apartments from Casablanca to Dubai, see the cash actually required, then request a private viewing.',
  prospectCta: 'Enter the buyer workspace',
  prospectSecondary: 'Create my account',
  pathTitle: 'We build',
  pathAccent: 'your route',
  pathLead:
    'You want to move from a budget to a key. The corridor takes you through the points where Tivela is strong: dual hub, total cost, Golden Visa, private viewing.',
  pathItems: [
    { title: 'Readable criteria', body: 'Intent, hubs, ceiling and yield floor. The shortlist narrows without noise.' },
    { title: 'Honest comparison', body: 'Price/m², charges, local tax and entry fees. A 6% gross in Dubai is not a 6% net in Morocco.' },
    { title: 'Cash before signing', body: 'Down payment, fees, monthly payment and cash-on-cash in the currency you think in.' },
    { title: 'Viewing, then closing', body: 'On site or on WhatsApp video. Only then offer, KYC and calendar.' }
  ],
  proofTitle: 'What the workspace calculates for you',
  proofItems: [
    { title: '6.6% Morocco', body: 'Indicative notary envelope, aligned with the Tivela simulator around one million dirhams.' },
    { title: '4% DLD · 2% ADM', body: 'Buyer registration fees in Dubai and Abu Dhabi, plus Dubai trustee.' },
    { title: '0% UAE rent', body: 'No personal tax on rents. Service charges are still deducted.' },
    { title: 'Golden Visa AED 2M', body: 'Automatic badge once the converted price reaches the federal threshold, subject to registration.' }
  ],
  previewTitle: 'The dashboard, already usable',
  previewLead: 'Work the four steps here. The full workspace keeps the same calculations.',
  gatewayEyebrow: 'Tivela workspace',
  gatewayBefore: 'What is your',
  gatewayAccent: 'profile',
  gatewayLead: 'Each role has its own page and workspace. Choose yours to see the path, then enter the dedicated dashboard.',
  gatewayOpen: 'See the path',
  gatewayAccount: 'Create the account',
  personas: [
    {
      id: 'agency',
      title: 'Agency',
      body: 'Mandates, team, pipeline and multi-city reporting.',
      href: '/pour-agences',
      signupRole: 'agency_owner',
      photo: '/media/editorial/interior-lounge.jpg'
    },
    {
      id: 'agent',
      title: 'Independent agent',
      body: 'Book, viewings, commissions and buyer matching.',
      href: '/pour-agents',
      signupRole: 'agent',
      photo: '/media/editorial/villa-horizon.webp'
    },
    {
      id: 'owner',
      title: 'Homeowner',
      body: 'Estimate, choose a sale channel, follow offers.',
      href: '/pour-proprietaires',
      signupRole: 'seller',
      photo: '/media/editorial/villa-pool-modern.jpg'
    },
    {
      id: 'developer',
      title: 'Developer',
      body: 'Programmes, stock and sales pace.',
      href: '/pour-promoteurs',
      signupRole: 'developer',
      photo: '/media/editorial/dubai-skyline.jpg'
    },
    {
      id: 'buyer',
      title: 'Buyer / Investor',
      body: 'Morocco ↔ UAE shortlist, net yield, financing, viewings.',
      href: '/pour-acheteurs',
      signupRole: 'buyer',
      photo: '/media/editorial/villa-white-pool.jpg'
    }
  ],
  redirecting: 'Opening your workspace…',
  wizardTitle: '3 questions, 30 seconds',
  wizardLead: 'Your workspace tunes itself to you: your neighbourhoods, your project, your budget. Everything is skippable.',
  wizardStepWhere: 'Where',
  wizardStepWhat: 'What',
  wizardStepHowMuch: 'How much',
  wizardCity: 'Your city',
  wizardZones: 'Your neighbourhoods',
  wizardZonesHint: 'Median per sqm — pick the ones you like.',
  wizardUsage: 'Your project',
  wizardUsageReside: 'Live in it',
  wizardUsageInvest: 'Invest',
  wizardType: 'Property type',
  wizardBudgetMode: 'Your budget',
  wizardBudgetTotal: 'Total budget',
  wizardBudgetMonthly: 'Monthly + down payment',
  wizardMonthly: 'Target monthly payment',
  wizardDown: 'Down payment',
  wizardBudgetPlaceholder: 'e.g. 1,500,000',
  wizardSkip: 'Skip',
  wizardNext: 'Continue',
  wizardDone: 'See my workspace',
  wizardVoici: 'Here is your workspace',
  wizardVoiciLead: 'Already live thanks to your answers:',
  wizardAlertOn: 'Alert active — you’ll be first to know when a matching home is published.',
  wizardMedian: 'Median per sqm',
  wizardEnter: 'Enter my workspace'
};

const AR: BuyerCopy = {
  ...FR,
  metaWorkspaceTitle: 'مساحة المشتري والمستثمر — تيڤيلا',
  metaWorkspaceDescription: 'ممر اقتناء المغرب ↔ الإمارات: قائمة مختصرة، مردود صافٍ، تمويل، إقامة ذهبية وزيارات خاصة.',
  metaProspectTitle: 'الشراء والاستثمار في المغرب والإمارات — تيڤيلا',
  metaProspectDescription:
    'للمشترين والمستثمرين: مقارنة الدار البيضاء ومراكش والرباط وطنجة وأكادير ودبي وفق المردود الصافي والرسوم والإقامة الذهبية.',
  metaGatewayTitle: 'ما هو ملفكم؟ — تيڤيلا',
  metaGatewayDescription: 'اختاروا مساحة تيڤيلا: وكالة، وكيل مستقل، مالك، مطوّر أو مشترٍ.',
  demo: 'عرض موجّه',
  preview: 'معاينة تفاعلية',
  backSite: 'العودة إلى الموقع',
  openFull: 'فتح المساحة الكاملة',
  signup: 'إنشاء حساب مشترٍ',
  login: 'تسجيل الدخول',
  corridorEyebrow: 'ممر الاقتناء',
  corridorTitle: 'من معاييركم',
  corridorAccent: 'حتى الإغلاق',
  corridorLead:
    'أربع مراحل. كل رقم مبرَّر: السعر للمتر، المردود الصافي بعد الرسوم والضريبة المحلية، كلفة الاقتناء الإجمالية، والنقد المجمَّد فعلياً.',
  steps: ['المعايير والميزانية', 'القائمة والمردود الصافي', 'التمويل / الإقامة الذهبية', 'الزيارات الخاصة والإغلاق'],
  stepHints: [
    'النية والمحاور والسقف والنوع وحد المردود.',
    'مقارنة المغرب والإمارات على الكلفة الحقيقية لا على سعر العرض فقط.',
    'الدفعة والعملة والقسط والعائد على النقد وعتبة الإقامة الذهبية 2 مليون درهم.',
    'زيارة خاصة حضورياً أو مباشرة عبر واتساب، ثم تنبيه سري خارج السوق.'
  ],
  next: 'متابعة',
  back: 'رجوع',
  intent: 'النية',
  intents: { residence: 'سكن', yield: 'مردود إيجاري', 'golden-visa': 'إقامة ذهبية' },
  hubs: 'المحاور',
  budget: 'الميزانية القصوى',
  minYield: 'الحد الأدنى للمردود الصافي',
  typology: 'النوع',
  allTypes: 'كل الأنواع',
  types: { villa: 'فيلا', apartment: 'شقة', penthouse: 'بنتهاوس', riad: 'رياض' },
  matching: 'عقارات متوافقة',
  noMatch: 'لا عقار يمر بهذه المرشحات. وسّعوا الميزانية أو المحاور أو حد المردود.',
  addShortlist: 'إضافة إلى القائمة',
  removeShortlist: 'إزالة',
  compare: 'مقارن المغرب ↔ الإمارات',
  compareLead:
    'جنباً إلى جنب: السعر/م²، المردود الصافي بعد الرسوم والضريبة، كلفة الاقتناء الإجمالية. المغرب: غلاف الموثق 6.6٪. دبي: دائرة الأراضي 4٪. أبوظبي: 2٪. الإمارات: 0٪ ضريبة شخصية على الإيجار.',
  compareEmpty: 'أضيفوا عقارات إلى القائمة لبدء المقارنة.',
  emptyEyebrow: 'مجموعة خاصة',
  emptyTitle: 'تفتح المجموعة مع أول التفويضات',
  emptyLead:
    'لا عقار معروض للجمهور بعد — تفتح المجموعة مع أول التفويضات الحقيقية. صفوا مشروعكم: الميزانية والمحاور والنية. يبلغكم مكتب تيڤيلا فور وصول عقار مناسب.',
  emptyName: 'الاسم',
  emptyPhone: 'واتساب',
  emptyProject: 'مشروعكم — الميزانية والمدينة والنية',
  emptyCta: 'إرسال بريفي',
  emptyNeed: 'أدخلوا اسماً ورقم واتساب.',
  emptySent: 'سُجّل البريف. يعود إليكم مكتب تيڤيلا.',
  emptyError: 'تعذر الإرسال الآن. أعيدوا المحاولة بعد قليل.',
  emptyMarketTitle: 'في الانتظار، اقرأوا السوق',
  emptyMarketBody: 'وسطاء المناطق وحركة الأحياء ومراجع المردود على ضفتي الممر.',
  emptyMarketCta: 'استكشاف ذكاء السوق',
  metric: 'المؤشر',
  priceSqm: 'السعر / م²',
  netYield: 'المردود الصافي / الكلفة الإجمالية',
  totalCost: 'كلفة الاقتناء الإجمالية',
  fees: 'رسوم الدخول',
  goldenVisa: 'الإقامة الذهبية',
  goldenVisaYes: 'عتبة 2 مليون درهم محققة',
  goldenVisaNo: 'دون عتبة 2 مليون درهم',
  taxNoteMa: 'المغرب: ضريبة إيجار إرشادية بعد خصم 40٪ وبمعدل 20٪.',
  taxNoteAe: 'الإمارات: 0٪ ضريبة شخصية على دخل الإيجار.',
  assumptions: 'رسوم وضرائب استرشادية — موثق المغرب 6.6٪، دائرة أراضي دبي 4٪ + أمين، أبوظبي 2٪. ليست استشارة ضريبية أو قانونية. العقارات المعروضة هي التفويضات الحقيقية المنشورة على تيڤيلا.',
  financeTitle: 'التمويل والنقد المطلوب فعلياً',
  financeLead: 'حرّكوا الدفعة وبدّلوا العملة. يُعاد احتساب القسط والعائد على النقد فوراً.',
  downPayment: 'الدفعة الأولى',
  currency: 'العملة',
  monthly: 'القسط الشهري',
  cashNeeded: 'إجمالي النقد الواجب توفيره',
  cashOnCash: 'العائد على النقد',
  rateNote: 'معدلات إرشادية: 4.70٪ درهم مغربي · 4.25٪ درهم إماراتي · 3.60٪ يورو. مدة 20 سنة. رسوم الدخول تبقى نقداً.',
  years: '20 سنة',
  visitTitle: 'زيارات خاصة',
  visitLead: 'اطلبوا زيارة حضورية أو جولة مباشرة عبر واتساب بحركة واحدة.',
  visitMode: 'الصيغة',
  modes: { 'in-person': 'زيارة خاصة حضورية', 'whatsapp-video': 'زيارة مباشرة واتساب' },
  visitName: 'الاسم',
  visitPhone: 'واتساب',
  visitWhen: 'الموعد المرغوب',
  requestVisit: 'طلب الزيارة',
  visitSent: 'سُجّل الطلب. مكتب تيڤيلا يؤكد الموعد.',
  visitFailed: 'تعذر الإرسال الآن. تحققوا من الاتصال وأعيدوا المحاولة.',
  visitNeed: 'أدخلوا اسماً ورقم واتساب وعقاراً.',
  alertTitle: 'تنبيه خارج السوق',
  alertLead: 'معايير سرية: المحور والميزانية والحد الأدنى للمردود والنوع. لا شيء يُنشر.',
  saveAlert: 'حفظ التنبيه',
  alertSaved: 'حُفظ التنبيه على هذا الجهاز.',
  alertSavedServer: 'التنبيه مفعّل: سنراسلك عبر البريد فور نشر عقار مطابق.',
  alertNeedAccount: 'لتفعيل التنبيه على كل أجهزتك، سجّل الدخول أو أنشئ حساب مشترٍ.',
  selectedAsset: 'العقار المختار',
  useForFinance: 'استخدامه للتمويل',
  visaBadge: 'إقامة ذهبية 2 مليون درهم',
  pickAsset: 'اختاروا عقاراً من القائمة لنمذجة التمويل.',
  occupancy: 'الإشغال',
  charges: 'الرسوم السنوية',
  tax: 'ضريبة الإيجار',
  netIncome: 'الدخل الصافي السنوي',
  closing: 'الإغلاق',
  closingLead: 'بعد الزيارة يجهّز المكتب العرض واعرف عميلك وجدول الموثق أو دائرة الأراضي. تبقون أصحاب القرار في كل درجة.',
  prospectEyebrow: 'مشترون ومستثمرون',
  prospectBefore: 'قارنوا المغرب والإمارات',
  prospectAccent: 'على المردود الصافي،',
  prospectAfter: 'لا على الكتيّب.',
  prospectLead:
    'مساحة واحدة لوضع المعايير واختيار فلل وشقق من الدار البيضاء إلى دبي، ورؤية النقد المطلوب فعلياً، ثم طلب زيارة خاصة.',
  prospectCta: 'دخول مساحة المشتري',
  prospectSecondary: 'إنشاء حسابي',
  pathTitle: 'نبني',
  pathAccent: 'طريقكم',
  pathLead:
    'تريدون الانتقال من ميزانية إلى مفتاح. الممر يمر بكم على نقاط قوة تيڤيلا: المحوران، الكلفة الإجمالية، الإقامة الذهبية، الزيارة الخاصة.',
  pathItems: [
    { title: 'معايير واضحة', body: 'النية والمحاور والسقف وحد المردود. تضيق القائمة دون ضجيج.' },
    { title: 'مقارنة صادقة', body: 'السعر/م² والرسوم والضريبة المحلية ورسوم الدخول. 6٪ إجمالي في دبي ليست 6٪ صافياً في المغرب.' },
    { title: 'النقد قبل التوقيع', body: 'الدفعة والرسوم والقسط والعائد على النقد بالعملة التي تفكرون بها.' },
    { title: 'الزيارة ثم الإغلاق', body: 'حضورياً أو عبر فيديو واتساب. بعدها فقط العرض واعرف عميلك والجدول.' }
  ],
  proofTitle: 'ما تحسبه المساحة لكم',
  proofItems: [
    { title: '6.6٪ المغرب', body: 'غلاف موثق إرشادي متوافق مع محاكي تيڤيلا حول مليون درهم.' },
    { title: '4٪ دائرة الأراضي · 2٪ أبوظبي', body: 'رسوم تسجيل المشتري في دبي وأبوظبي، مع أمين التسجيل في دبي.' },
    { title: '0٪ إيجار الإمارات', body: 'لا ضريبة شخصية على الإيجارات. رسوم الخدمة تبقى مخصومة.' },
    { title: 'إقامة ذهبية 2 مليون درهم', body: 'شارة تلقائية عندما يبلغ السعر المحوَّل العتبة الاتحادية، وفق شروط التسجيل.' }
  ],
  previewTitle: 'لوحة القيادة، قابلة للاستخدام الآن',
  previewLead: 'حرّكوا المراحل الأربع هنا. المساحة الكاملة تعتمد الحسابات نفسها.',
  gatewayEyebrow: 'مساحة تيڤيلا',
  gatewayBefore: 'ما هو',
  gatewayAccent: 'ملفكم',
  gatewayLead: 'لكل مهنة صفحتها ومساحتها. اختاروا ملفكم لرؤية المسار ثم دخول لوحة القيادة المخصصة.',
  gatewayOpen: 'رؤية المسار',
  gatewayAccount: 'إنشاء الحساب',
  personas: [
    {
      id: 'agency',
      title: 'وكالة',
      body: 'وكالات وفريق ومسار وتقارير متعددة المدن.',
      href: '/pour-agences',
      signupRole: 'agency_owner',
      photo: '/media/editorial/interior-lounge.jpg'
    },
    {
      id: 'agent',
      title: 'وكيل مستقل',
      body: 'محفظة وزيارات وعمولات ومطابقة مشترين.',
      href: '/pour-agents',
      signupRole: 'agent',
      photo: '/media/editorial/villa-horizon.webp'
    },
    {
      id: 'owner',
      title: 'مالك',
      body: 'تقدير واختيار قناة البيع ومتابعة العروض.',
      href: '/pour-proprietaires',
      signupRole: 'seller',
      photo: '/media/editorial/villa-pool-modern.jpg'
    },
    {
      id: 'developer',
      title: 'مطوّر',
      body: 'برامج ومخزون وإيقاع التسويق.',
      href: '/pour-promoteurs',
      signupRole: 'developer',
      photo: '/media/editorial/dubai-skyline.jpg'
    },
    {
      id: 'buyer',
      title: 'مشترٍ / مستثمر',
      body: 'قائمة المغرب ↔ الإمارات، مردود صافٍ، تمويل، زيارات.',
      href: '/pour-acheteurs',
      signupRole: 'buyer',
      photo: '/media/editorial/villa-white-pool.jpg'
    }
  ],
  redirecting: 'جارٍ فتح مساحتكم…',
  wizardTitle: '3 أسئلة، 30 ثانية',
  wizardLead: 'تتضبط مساحتك وفقك: أحياؤك، مشروعك، ميزانيتك. وكل شيء قابل للتخطي.',
  wizardStepWhere: 'أين',
  wizardStepWhat: 'ماذا',
  wizardStepHowMuch: 'كم',
  wizardCity: 'مدينتك',
  wizardZones: 'أحياؤك',
  wizardZonesHint: 'الوسيط للمتر المربع — اختر ما يهمك.',
  wizardUsage: 'مشروعك',
  wizardUsageReside: 'للسكن',
  wizardUsageInvest: 'للاستثمار',
  wizardType: 'نوع العقار',
  wizardBudgetMode: 'ميزانيتك',
  wizardBudgetTotal: 'الميزانية الإجمالية',
  wizardBudgetMonthly: 'قسط + دفعة أولى',
  wizardMonthly: 'القسط الشهري المستهدف',
  wizardDown: 'الدفعة الأولى المتوفرة',
  wizardBudgetPlaceholder: 'مثال: 1,500,000',
  wizardSkip: 'تخطٍ',
  wizardNext: 'متابعة',
  wizardDone: 'شاهد مساحتي',
  wizardVoici: 'هذه مساحتك',
  wizardVoiciLead: 'مفعّلة بالفعل بفضل إجاباتك:',
  wizardAlertOn: 'التنبيه مفعّل — ستكون أول من يعلم عند نشر عقار مطابق.',
  wizardMedian: 'الوسيط للمتر المربع',
  wizardEnter: 'الدخول إلى مساحتي'
};

const TABLE: Record<BuyerLocale, BuyerCopy> = { fr: FR, en: EN, ar: AR };

export function buyerCopy(locale: string): BuyerCopy {
  return TABLE[asBuyerLocale(locale)];
}
