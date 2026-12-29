import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/constants';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.shortName,
    description:
      'Marketplace immobilière de luxe Maroc ↔ Dubaï. Catalogue, intelligence marché, estimation indicative et concierge trilingue.',
    start_url: '/fr',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0A0A0A',
    lang: 'fr',
    dir: 'ltr',
    categories: ['business', 'lifestyle'],
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png', purpose: 'any' }
    ]
  };
}
