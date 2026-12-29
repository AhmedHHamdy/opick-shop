// Route access rules used by proxy.ts. Paths are written WITHOUT the locale
// prefix ('/dashboard', not '/en/dashboard').
//
// Every route that is not listed below is PROTECTED (requires a session).
// A route matches itself and everything under it ('/blog' matches '/blog/post-1'),
// except '/' which only matches the home page.

// Open to everyone, signed in or not
export const publicRoutes: string[] = ['/'];

// Only for guests — signed-in users are redirected to DEFAULT_LOGIN_REDIRECT
export const authRoutes: string[] = ['/signin', '/signup', '/forgot-password', '/reset-password'];

export const DEFAULT_LOGIN_REDIRECT = '/';

export function matchesRoute(path: string, routes: string[]): boolean {
  return routes.some(route => path === route || (route !== '/' && path.startsWith(`${route}/`)));
}
