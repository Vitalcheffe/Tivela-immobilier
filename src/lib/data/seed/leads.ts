import type { AiConversation, Lead } from '../../types';

// Leads & conversations de démonstration — visibles dans /admin (mode démo).
export const demoLeads: Lead[] = [
  {
    id: 'l1',
    created_at: '2026-12-24T09:12:00Z',
    name: 'Sofia El Mansouri',
    phone: '+212 6 61 00 00 01',
    email: 'sofia.elmansouri@example.com',
    budget: 6500000,
    currency: 'MAD',
    profile: 'mre',
    interest: 'Villa familiale, Bouskoura ou Anfa',
    interest_property: 'les-cedres-bouskoura',
    source: 'concierge',
    lead_score: 78,
    status: 'qualified',
    notes: 'Retour au Maroc depuis Paris en 2027 — veut visiter Bouskoura en janvier.'
  },
  {
    id: 'l2',
    created_at: '2026-12-23T16:40:00Z',
    name: 'Khalid Al Rashid',
    phone: '+971 50 000 0002',
    email: 'k.alrashid@example.com',
    budget: 9000000,
    currency: 'AED',
    profile: 'gulf',
    interest: 'Penthouse Downtown, vue Burj',
    interest_property: 'burj-vista-sky',
    source: 'whatsapp',
    lead_score: 84,
    status: 'visit',
    notes: 'Visite programmée — souhaite le plan 40/60 détaillé.'
  },
  {
    id: 'l3',
    created_at: '2026-12-22T11:05:00Z',
    name: 'Claire Dubois',
    phone: '+33 6 00 00 00 03',
    email: 'claire.dubois@example.com',
    budget: 4500000,
    currency: 'EUR',
    profile: 'europe',
    interest: 'Résidence secondaire Marrakech, location saisonnière',
    interest_property: 'amelkis-edge-palmeraie',
    source: 'web',
    lead_score: 66,
    status: 'qualified',
    notes: 'Compare Marrakech et Tanger.'
  },
  {
    id: 'l4',
    created_at: '2026-12-21T19:30:00Z',
    name: 'Youssef Benjelloun',
    phone: '+212 6 62 00 00 04',
    email: null,
    budget: 3000000,
    currency: 'MAD',
    profile: 'resident',
    interest: 'Appartement neuf Casablanca, livraison proche',
    interest_property: 'ocean-terraces-dar-bouazza',
    source: 'rdv',
    lead_score: 52,
    status: 'new',
    notes: null
  },
  {
    id: 'l5',
    created_at: '2026-12-20T08:15:00Z',
    name: 'Ahmed Al Suwaidi',
    phone: '+971 55 000 0005',
    email: 'a.alsuwaidi@example.com',
    budget: 40000000,
    currency: 'AED',
    profile: 'investor',
    interest: 'Signature Villa Palm Jumeirah',
    interest_property: 'palm-signature-frond',
    source: 'preview',
    lead_score: 92,
    status: 'visit',
    notes: 'Démo « Cheval de Troie » consultée 3 fois. Family office.'
  },
  {
    id: 'l6',
    created_at: '2026-12-18T14:22:00Z',
    name: 'Nadia Cherkaoui',
    phone: '+212 6 63 00 00 06',
    email: 'nadia.cherkaoui@example.com',
    budget: 5200000,
    currency: 'MAD',
    profile: 'investor',
    interest: 'Terrain prime Bouskoura, villa d’architecte',
    interest_property: 'terrain-golf-bouskoura',
    source: 'brochure',
    lead_score: 47,
    status: 'closed',
    notes: 'Acquis via off-market — dossier archivé.'
  }
];

export const demoConversations: AiConversation[] = [
  {
    id: 'c1',
    created_at: '2026-12-24T09:10:00Z',
    channel: 'web',
    language: 'fr',
    lead_phone: '+212 6 61 00 00 01',
    messages: [
      { role: 'user', content: 'Bonjour, je cherche une villa à Bouskoura pour un retour au Maroc en 2027.', at: '2026-12-24T09:10:00Z' },
      { role: 'assistant', content: 'Bonjour et bienvenue chez Tivela. Excellente intuition : Bouskoura Golf City reste notre quartier familial le plus demandé par les MRE. Quel budget envisagez-vous, en MAD ou dans votre devise de référence ?', at: '2026-12-24T09:10:05Z' },
      { role: 'user', content: 'Environ 6 à 7 millions de dirhams, financement MRE possible ?', at: '2026-12-24T09:11:00Z' },
      { role: 'assistant', content: 'Parfaitement dans la fourchette des Villas Les Cèdres (à partir de 8,9 M MAD, plan 25/45/30) et la résidence Anfa Céleste. Oui : jusqu’à 70% de l’acte est finançable pour les MRE selon les standards du marché marocain. Souhaitez-vous la brochure privée des Cèdres, avec simulateur de rendement intégré ?', at: '2026-12-24T09:11:08Z' },
      { role: 'user', content: 'Oui avec plaisir, mon WhatsApp est le +212 6 61 00 00 01.', at: '2026-12-24T09:12:00Z' },
      { role: 'assistant', content: 'C’est noté — un conseiller Tivela vous recontacte aujourd’hui avec la brochure privée et deux créneaux de visite. Le concierge reste disponible 24/7.', at: '2026-12-24T09:12:10Z' }
    ]
  },
  {
    id: 'c2',
    created_at: '2026-12-23T16:38:00Z',
    channel: 'whatsapp',
    language: 'en',
    lead_phone: '+971 50 000 0002',
    messages: [
      { role: 'user', content: 'Hi — is the Burj Vista Sky payment plan really 40/60?', at: '2026-12-23T16:38:00Z' },
      { role: 'assistant', content: 'Yes — 10% on reservation, 30% during construction and 60% on handover, 2027 delivery. Gross yield in Downtown currently averages 5.3% (DLD-indicative). Shall I arrange a private viewing with the floor plans?', at: '2026-12-23T16:38:12Z' },
      { role: 'user', content: 'Yes please, I am in Downtown this week.', at: '2026-12-23T16:40:00Z' },
      { role: 'assistant', content: 'A Tivela advisor will confirm your slot within the hour. Anything else — Golden Visa eligibility above AED 2M, perhaps?', at: '2026-12-23T16:40:20Z' }
    ]
  }
];
