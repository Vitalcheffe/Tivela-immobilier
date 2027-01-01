import { siteOrigin } from '@/lib/seo';

const SITEMAPS = ['pages', 'listings', 'programmes', 'zones', 'guides', 'universe'] as const;

export function GET() {
  const origin = siteOrigin();
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...SITEMAPS.map((id) => `  <sitemap><loc>${origin}/sitemap/${id}.xml</loc></sitemap>`),
    '</sitemapindex>'
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
