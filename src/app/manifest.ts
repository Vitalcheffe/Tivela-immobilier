import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/constants';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.shortName,
    description:
      'Marketplace immobilière Maroc ↔ Émirats Arabes Unis. Catalogue, intelligence marché, estimation indicative et concierge trilingue.',
    start_url: '/fr',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FAF9F6',
    theme_color: '#FAF9F6',
    lang: 'fr',
    dir: 'ltr',
    categories: ['business', 'lifestyle'],
    shortcuts: [
      { name: 'Rechercher', short_name: 'Rechercher', url: '/fr/collection', icons: [{ src: '/pwa-icon?size=192', sizes: '192x192' }] },
      { name: 'Programmes neufs', short_name: 'Neuf', url: '/fr/programmes', icons: [{ src: '/pwa-icon?size=192', sizes: '192x192' }] },
      { name: 'Carte & prix', short_name: 'Carte', url: '/fr/carte', icons: [{ src: '/pwa-icon?size=192', sizes: '192x192' }] },
      { name: 'Favoris', short_name: 'Favoris', url: '/fr/favoris', icons: [{ src: '/pwa-icon?size=192', sizes: '192x192' }] }
    ],
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/pwa-icon?size=192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon?size=512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon?size=512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png', purpose: 'any' }
    ]
  };
}
