import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import {
  dashboardPathForRole,
  isAuthEntryPath,
  isWorkspacePath,
  localizedPath,
  roleMayAccessPath,
  safeInternalPath,
  stripLocale
} from './lib/auth-access';
import { copyCookies, refreshAuthSession } from './lib/supabase/middleware';
import { isSupabaseConfigured } from './lib/data';
import { legacyRedirectPath } from './lib/legacy-redirects';

const intl = createMiddleware(routing);

function isPublicAdminPath(pathname: string): boolean {
  return pathname === '/admin/login' || pathname === '/api/admin/login';
}

function roleFromUser(user: { app_metadata?: Record<string, unknown> } | null): string | null {
  const role = user?.app_metadata?.tivela_role;
  return typeof role === 'string' ? role : null;
}

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const forwardedProto = req.headers.get('x-forwarded-proto');
  if (forwardedProto === 'http') {
    const httpsUrl = req.nextUrl.clone();
    httpsUrl.protocol = 'https:';
    return NextResponse.redirect(httpsUrl, 301);
  }

  const legacy = legacyRedirectPath(pathname);
  if (legacy) {
    const target = req.nextUrl.clone();
    target.pathname = legacy;
    target.search = '';
    return NextResponse.redirect(target, 301);
  }

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (isPublicAdminPath(pathname)) {
      const { response } = await refreshAuthSession(req);
      return response;
    }
    const { response, user } = await refreshAuthSession(req);
    if (!user) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
      }
      const url = req.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('next', pathname);
      return copyCookies(response, NextResponse.redirect(url));
    }
    return response;
  }

  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/preview') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/_vercel') ||
    pathname === '/icon' ||
    pathname.startsWith('/icon/') ||
    pathname.startsWith('/apple-icon') ||
    pathname.startsWith('/opengraph-image') ||
    pathname.startsWith('/twitter-image') ||
    pathname.startsWith('/manifest') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const { response: sessionResponse, user } = await refreshAuthSession(req);
  const intlResponse = intl(req);
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-tivela-path', pathname);
  const continued =
    intlResponse.headers.get('location') == null
      ? NextResponse.next({ request: { headers: requestHeaders } })
      : intlResponse;
  const response = copyCookies(sessionResponse, copyCookies(intlResponse, continued));
  const { locale, path } = stripLocale(pathname);

  if (!isSupabaseConfigured()) {
    return response;
  }

  if (isWorkspacePath(pathname)) {
    if (!user) {
      const login = req.nextUrl.clone();
      login.pathname = localizedPath(locale, '/login');
      login.searchParams.set('next', pathname);
      return copyCookies(sessionResponse, NextResponse.redirect(login));
    }
    if (!user.email_confirmed_at) {
      const confirm = req.nextUrl.clone();
      confirm.pathname = localizedPath(locale, '/confirm-email');
      if (user.email) confirm.searchParams.set('email', user.email);
      return copyCookies(sessionResponse, NextResponse.redirect(confirm));
    }
    const role = roleFromUser(user);
    if (path === '/workspace' && role) {
      const home = req.nextUrl.clone();
      home.pathname = role === 'admin' ? '/admin' : localizedPath(locale, dashboardPathForRole(role));
      home.search = '';
      return copyCookies(sessionResponse, NextResponse.redirect(home));
    }
    if (role && !roleMayAccessPath(role, pathname)) {
      const home = req.nextUrl.clone();
      home.pathname = role === 'admin' ? '/admin' : localizedPath(locale, dashboardPathForRole(role));
      home.search = '';
      return copyCookies(sessionResponse, NextResponse.redirect(home));
    }
  }

  if (user && user.email_confirmed_at && isAuthEntryPath(pathname) && path !== '/confirm-email') {
    const role = roleFromUser(user);
    const next = safeInternalPath(req.nextUrl.searchParams.get('next'), '');
    const target = req.nextUrl.clone();
    if (next) {
      target.pathname = next;
      target.search = '';
    } else if (role === 'admin') {
      target.pathname = '/admin';
      target.search = '';
    } else {
      target.pathname = localizedPath(locale, dashboardPathForRole(role));
      target.search = '';
    }
    return copyCookies(sessionResponse, NextResponse.redirect(target));
  }

  return response;
}

export const config = {
  matcher: '/((?!_next|_vercel|.*\\..*).*)'
};
