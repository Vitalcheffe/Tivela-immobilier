import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://immo.tivela.ma'),
  title: {
    default: 'Tivela Immobilier — Casablanca ↔ Dubaï',
    template: '%s'
  },
  description: "Marketplace immobilière et studio de commercialisation IA. Maroc et Dubaï.",
  applicationName: 'Tivela Immobilier',
  robots: { index: true, follow: true },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined
  },
  openGraph: {
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Tivela Immobilier — Casablanca ↔ Dubaï' }]
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/opengraph-image']
  }
};

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
