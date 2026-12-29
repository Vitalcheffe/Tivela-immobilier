import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://immo.tivela.ma'),
  title: {
    default: 'Tivela Immobilier — Casablanca ↔ Dubaï',
    template: '%s'
  },
  description: "Plateforme immobilière ultra-luxe & studio de commercialisation augmenté à l'IA. Collection privée off-plan et biens d'exception entre le Maroc et Dubaï.",
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  themeColor: '#0A0A0B',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
