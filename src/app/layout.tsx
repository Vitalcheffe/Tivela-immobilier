import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://immo.tivela.ma'),
  title: {
    default: 'Tivela Immobilier — Casablanca ↔ Dubaï',
    template: '%s'
  },
  description: "Marketplace immobilière et studio de commercialisation IA. Maroc et Dubaï.",
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' }
    ],
    apple: '/apple-touch-icon.png'
  },
  openGraph: {
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Tivela Immobilier — Casablanca ↔ Dubaï' }]
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.jpg']
  }
};

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
