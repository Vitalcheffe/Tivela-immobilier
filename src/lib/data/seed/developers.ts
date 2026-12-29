import type { Developer } from '../../types';

// Promoteurs de démonstration — fictifs, remplaçables depuis la table `developers`.
export const developers: Developer[] = [
  {
    id: 'd1',
    slug: 'atlas-horizon',
    name: 'Atlas Horizon Development',
    city: 'Casablanca',
    country: 'MA',
    description:
      'Promoteur résidentiel haut de gamme, Casablanca & Bouskoura — résidences services et villas golf. (Fiche de démonstration)',
    is_demo: true
  },
  {
    id: 'd2',
    slug: 'medina-prestige',
    name: 'Medina Prestige Group',
    city: 'Marrakech',
    country: 'MA',
    description:
      'Maison de promotion orientée riads contemporains et villas de Palmeraie, Marrakech. (Fiche de démonstration)',
    is_demo: true
  },
  {
    id: 'd3',
    slug: 'etroit-rivage',
    name: 'Détroit Rivage Développement',
    city: 'Tanger',
    country: 'MA',
    description:
      'Développeur balnéaire de la baie de Tanger, résidences panoramiques sur le détroit. (Fiche de démonstration)',
    is_demo: true
  },
  {
    id: 'd4',
    slug: 'meridian-gulf',
    name: 'Meridian Gulf Properties',
    city: 'Dubai',
    country: 'AE',
    description:
      'Boutique developer, water-front towers à Dubai Creek Harbour et Business Bay. (Fiche de démonstration)',
    is_demo: true
  },
  {
    id: 'd5',
    slug: 'crescent-waterfront',
    name: 'Crescent Waterfront Developers',
    city: 'Dubai',
    country: 'AE',
    description:
      'Promoteur de résidences d’exception sur Palm Jumeirah et Dubai Marina. (Fiche de démonstration)',
    is_demo: true
  },
  {
    id: 'd6',
    slug: 'emerald-desert',
    name: 'Emerald Desert Estates',
    city: 'Dubai',
    country: 'AE',
    description:
      'Spécialiste villas golf et family estates, Dubai Hills Estate. (Fiche de démonstration)',
    is_demo: true
  }
];
