import { NextResponse } from 'next/server';
import { hasLocale } from 'next-intl';
import createMiddleware from 'next-intl/middleware';
import { auth } from './auth';
import { authRoutes, DEFAULT_LOGIN_REDIRECT, matchesRoute, publicRoutes } from './core/auth/routes';
import { routing } from './core/i18n/routing';

const handleI18nRouting = createMiddleware(routing);

// '/ar/dashboard' → { locale: 'ar', path: '/dashboard' }
// '/dashboard'    → { locale: undefined, path: '/dashboard' }
function splitLocale(pathname: string) {
  const [, first, ...rest] = pathname.split('/');
  if (hasLocale(routing.locales, first)) return { locale: first, path: `/${rest.join('/')}` };
  return { locale: undefined, path: pathname };
}

function withLocale(locale: string | undefined, path: string) {
  if (!locale) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

// Optimistic check only (reads the session cookie, no backend call).
// Pages/actions that touch sensitive data must still call auth() themselves.
export default auth(req => {
  const { nextUrl } = req;
  const { locale, path } = splitLocale(nextUrl.pathname);
  const isLoggedIn = !!req.auth?.user;

  // Guest-only pages (signin, signup, ...)
  if (matchesRoute(path, authRoutes)) {
    if (isLoggedIn) return NextResponse.redirect(new URL(withLocale(locale, DEFAULT_LOGIN_REDIRECT), nextUrl));
    return handleI18nRouting(req);
  }

  // Everything that isn't public requires a session
  if (!isLoggedIn && !matchesRoute(path, publicRoutes)) {
    return NextResponse.redirect(new URL(withLocale(locale, '/'), nextUrl));
  }

  return handleI18nRouting(req);
});


export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
