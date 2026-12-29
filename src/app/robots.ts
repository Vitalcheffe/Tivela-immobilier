import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/constants';
import { routing } from '@/i18n/routing';

const PRIVATE_PATHS = ['/api/', '/admin', '/preview', '/workspace', '/login', '/signup'];

function localizedDisallow(): string[] {
  const localized = routing.locales.flatMap((locale) =>
    ['/workspace', '/login', '/signup'].map((path) => `/${locale}${path}`)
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
  const siteUrl = SITE.url.replace(/\/$/, '');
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
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl
  };
}
