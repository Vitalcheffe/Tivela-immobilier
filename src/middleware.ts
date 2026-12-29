import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// next-intl gère la redirection i18n.
// Les segments techniques (API, admin, preview, fichiers statiques) restent hors i18n.
export default createMiddleware(routing);

export const config = {
  matcher: '/((?!api|_next|_vercel|admin|preview|.*\\..*).*)'
};
