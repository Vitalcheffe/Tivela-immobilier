export type WorkspaceRole = 'seller' | 'buyer' | 'agent' | 'agency';
export type DealStage = 'new' | 'viewing' | 'negotiation' | 'legal';

export interface DemoDeal {
  id: string;
  stage: DealStage;
  priority: 'Low' | 'Medium' | 'High';
  title: string;
  price: string;
  city: string;
  date: string;
  photo: string;
  comments: number;
  files: number;
}

export const DEMO_DEALS: DemoDeal[] = [
  { id: 'DXB-04219', stage: 'new', priority: 'Low', title: '3 bedrooms — Terrace & Garden', price: '2,450,000 AED', city: 'Dubai Hills', date: '25 Nov 2026', photo: '/media/editorial/villa-pool-white.jpg', comments: 3, files: 1 },
  { id: 'CAS-01842', stage: 'new', priority: 'Low', title: 'Villa Bouskoura Golf', price: '8,900,000 MAD', city: 'Bouskoura', date: '02 Dec 2026', photo: '/media/editorial/villa-timber-garden.jpg', comments: 2, files: 2 },
  { id: 'DXB-04217', stage: 'viewing', priority: 'Medium', title: '1 bedroom — Pool', price: '2,650,000 AED', city: 'Dubai Marina', date: '21 Nov 2026', photo: '/media/editorial/dubai-burj.jpg', comments: 12, files: 6 },
  { id: 'DXB-04208', stage: 'negotiation', priority: 'Low', title: '3 bedrooms — Sea View', price: '3,200,000 AED', city: 'Palm Jumeirah', date: '22 Nov 2026', photo: '/media/editorial/dubai-palm.jpg', comments: 23, files: 10 },
  { id: 'DXB-04207', stage: 'legal', priority: 'High', title: 'Penthouse — High Floor', price: '9,200,000 AED', city: 'Downtown Dubai', date: '30 Nov 2026', photo: '/media/editorial/dubai-skyline.jpg', comments: 34, files: 12 },
  { id: 'RAK-01120', stage: 'negotiation', priority: 'Low', title: 'Villa Palmeraie', price: '12,500,000 MAD', city: 'Marrakech', date: '04 Dec 2026', photo: '/media/editorial/villa-forest.jpg', comments: 6, files: 3 }
];

export const STAGES: { id: DealStage; label: string; color: string }[] = [
  { id: 'new', label: 'New', color: '#C4B5FD' },
  { id: 'viewing', label: 'Viewing Scheduled', color: '#FCD34D' },
  { id: 'negotiation', label: 'Negotiation', color: '#93C5FD' },
  { id: 'legal', label: 'Legal & Documentation', color: '#86EFAC' }
];
