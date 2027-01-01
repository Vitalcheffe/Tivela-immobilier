import type { TivelaRole } from './rbac';

export const AUTH_LOCALES = ['fr', 'en', 'ar'] as const;
export type AuthLocale = (typeof AUTH_LOCALES)[number];

/** Accueil de chaque rôle. Admin reste sur la console, pas un workspace public. */
export const ROLE_DASHBOARD: Record<TivelaRole, string> = {
  buyer: '/workspace/acheteur',
  seller: '/workspace/proprietaire',
  agent: '/workspace/agent',
  agency_owner: '/workspace/agence',
  agency_member: '/workspace/agence',
  developer: '/workspace/promoteur',
  admin: '/admin'
};

const WORKSPACE_ROLE_PREFIX: { prefix: string; roles: readonly TivelaRole[] }[] = [
  { prefix: '/workspace/acheteur', roles: ['buyer', 'admin'] },
  { prefix: '/workspace/investisseur', roles: ['buyer', 'admin'] },
  { prefix: '/workspace/proprietaire', roles: ['seller', 'admin'] },
  { prefix: '/workspace/agent', roles: ['agent', 'admin'] },
  { prefix: '/workspace/agence', roles: ['agency_owner', 'agency_member', 'admin'] },
  { prefix: '/workspace/promoteur', roles: ['developer', 'admin'] }
];

export function isAuthLocale(value: string): value is AuthLocale {
  return (AUTH_LOCALES as readonly string[]).includes(value);
}

export function dashboardPathForRole(role: string | null | undefined): string {
  if (role && role in ROLE_DASHBOARD) return ROLE_DASHBOARD[role as TivelaRole];
  return '/workspace/acheteur';
}

export function localizedPath(locale: string, path: string): string {
  const safe = isAuthLocale(locale) ? locale : 'fr';
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `/${safe}${clean}`;
}

/** Empêche les redirections ouvertes : uniquement un chemin interne. */
export function safeInternalPath(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback;
  if (value.includes('://')) return fallback;
  return value;
}

export function stripLocale(pathname: string): { locale: AuthLocale; path: string } {
  const parts = pathname.split('/');
  const maybe = parts[1] ?? '';
  if (isAuthLocale(maybe)) {
    const rest = `/${parts.slice(2).join('/')}`.replace(/\/$/, '') || '/';
    return { locale: maybe, path: rest === '/' ? '/' : rest };
  }
  return { locale: 'fr', path: pathname || '/' };
}

export function isWorkspacePath(pathname: string): boolean {
  const { path } = stripLocale(pathname);
  return path === '/workspace' || path.startsWith('/workspace/');
}

export function isAuthEntryPath(pathname: string): boolean {
  const { path } = stripLocale(pathname);
  return path === '/login' || path === '/signup' || path === '/forgot-password' || path === '/confirm-email';
}

export function roleMayAccessPath(role: string | null | undefined, pathname: string): boolean {
  const { path } = stripLocale(pathname);
  if (path === '/workspace') return true;
  const rule = WORKSPACE_ROLE_PREFIX.find((item) => path === item.prefix || path.startsWith(`${item.prefix}/`));
  if (!rule) return true;
  return Boolean(role && (rule.roles as readonly string[]).includes(role));
}

export function passwordIssue(password: string): 'short' | null {
  return password.length >= 8 ? null : 'short';
}
