import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Déploiement : serveur autonome (node_modules minimal tracé) — voir .zcode-site/stage
  output: 'standalone',
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' }
    ]
  },
  eslint: { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },
  async redirects() {
    const locales = ['fr', 'en', 'ar'] as const;
    const tourism = [
      { source: '/', destination: '/fr', permanent: true },
      { source: '/dakhla', destination: '/fr/marche/dakhla', permanent: true },
      { source: '/nature', destination: '/fr/guides', permanent: true },
      { source: '/stories/:path*', destination: '/fr/guides', permanent: true }
    ];
    const localized = locales.flatMap((locale) => [
      { source: `/${locale}/dakhla`, destination: `/${locale}/marche/dakhla`, permanent: true },
      { source: `/${locale}/nature`, destination: `/${locale}/guides`, permanent: true },
      { source: `/${locale}/stories/:path*`, destination: `/${locale}/guides`, permanent: true }
    ]);
    return [...tourism, ...localized];
  }
};

export default withNextIntl(nextConfig);
