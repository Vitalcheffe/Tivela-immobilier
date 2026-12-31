import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma'),
  title: {
    default: 'Tivela Immobilier — Maroc ↔ Émirats Arabes Unis',
    template: '%s'
  },
  description:
    'Marketplace immobilière et studio de commercialisation IA. Maroc et Dubaï : Casablanca, Marrakech, Rabat, Tanger, Agadir et les quartiers publiés de Dubaï.',
  applicationName: 'Tivela Immobilier',
  appleWebApp: { capable: true, title: 'Tivela', statusBarStyle: 'default' },
  formatDetection: { telephone: true },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon', type: 'image/png', sizes: '32x32' }
    ],
    apple: [
      { url: '/apple-icon', sizes: '180x180', type: 'image/png' },
      { url: '/pwa-icon?size=192', sizes: '192x192', type: 'image/png' }
    ]
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined
  },
  openGraph: {
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Tivela Immobilier — Maroc ↔ Émirats Arabes Unis · Immobilier d’Exception & Intelligence Marché'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/opengraph-image']
  }
};

export const viewport: Viewport = {
  themeColor: '#FAF9F6',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
