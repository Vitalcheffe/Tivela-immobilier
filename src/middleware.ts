import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import { ADMIN_COOKIE, verifyAdminSessionToken } from './lib/admin-session';

const intl = createMiddleware(routing);

function isPublicAdminPath(pathname: string): boolean {
  return pathname === '/admin/login' || pathname === '/api/admin/login';
}

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    if (isPublicAdminPath(pathname)) {
      return NextResponse.next();
    }
    const ok = await verifyAdminSessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
    if (!ok) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
      }
      const url = req.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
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

  return intl(req);
}

export const config = {
  matcher: '/((?!_next|_vercel|.*\\..*).*)'
};
