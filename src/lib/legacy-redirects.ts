const LOCALES = ['fr', 'en', 'ar'] as const;

const HOME_PATHS = new Set([
  '/stories/the-white-dune',
  '/stories/oyster-road',
  '/stories/the-kite-cabin-manifesto',
  '/stories/atlas-chapter-two',
  '/nature',
  '/private',
  '/getting-here',
  '/the-estate'
]);

export function legacyRedirectPath(pathname: string): string | null {
  const locale = LOCALES.find((item) => pathname === `/${item}` || pathname.startsWith(`/${item}/`)) ?? null;
  const path = locale ? pathname.slice(locale.length + 1) || '/' : pathname;
  const prefix = `/${locale ?? 'fr'}`;

  if (path === '/dakhla' && !locale) return '/fr/dakhla';
  if (path === '/neuf' || path.startsWith('/neuf/')) return `${prefix}/programmes`;
  if (path === '/about') return `${prefix}/brand`;
  if (path === '/conseiller' && locale === 'en') return '/en/advisor';
  if (path === '/advisor' && locale && locale !== 'en') return `${prefix}/conseiller`;
  if (path === '/faq') return prefix;
  if (HOME_PATHS.has(path) || path.startsWith('/stories/')) return prefix;
  return null;
}
