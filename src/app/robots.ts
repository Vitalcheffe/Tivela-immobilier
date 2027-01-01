import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/seo';
import { routing } from '@/i18n/routing';

const PRIVATE_PATHS = [
  '/admin',
  '/api/admin',
  '/api/',
  '/preview',
  '/workspace',
  '/login',
  '/signup',
  '/favoris'
];

function localizedDisallow(): string[] {
  const localized = routing.locales.flatMap((locale) =>
    ['/workspace', '/login', '/signup', '/forgot-password', '/reset-password', '/confirm-email', '/auth', '/admin', '/favoris'].map(
      (path) => `/${locale}${path}`
    )
  );
  return [...PRIVATE_PATHS, ...localized];
}

const CRAWLERS = [
  'Googlebot',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'ClaudeBot',
  'PerplexityBot',
  'Google-Extended'
] as const;

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  const disallow = localizedDisallow();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow
      },
      ...CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow
      }))
    ],
    sitemap: [
      `${origin}/sitemap.xml`,
      `${origin}/sitemap/pages.xml`,
      `${origin}/sitemap/listings.xml`,
      `${origin}/sitemap/programmes.xml`,
      `${origin}/sitemap/zones.xml`,
      `${origin}/sitemap/guides.xml`,
      `${origin}/sitemap/universe.xml`
    ],
    host: origin
  };
}
