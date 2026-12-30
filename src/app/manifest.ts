import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/constants';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.shortName,
    description:
      'Marketplace immobilière Maroc ↔ Émirats Arabes Unis. Catalogue, intelligence marché, estimation indicative et concierge trilingue.',
    start_url: '/fr',
    display: 'standalone',
    background_color: '#EEF1F5',
    theme_color: '#111111',
    lang: 'fr',
    dir: 'ltr',
    categories: ['business', 'lifestyle'],
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon', sizes: '32x32', type: 'image/png', purpose: 'any' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png', purpose: 'any' },
      { src: '/favicon.ico', sizes: '48x48', type: 'image/x-icon', purpose: 'any' }
    ]
  };
}
