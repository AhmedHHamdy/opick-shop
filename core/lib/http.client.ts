import 'client-only';
import { getSession } from 'next-auth/react';
import { createApi } from './http';

let tokenPromise: Promise<string | undefined> | undefined;

// Called by <SessionProvider> whenever the session changes (sign in/out, update()),
// so requests don't have to fetch /api/auth/session every time
export function setClientAccessToken(token: string | undefined) {
  tokenPromise = Promise.resolve(token);
}

// Before the first sync, fetch the session once and reuse it
function getAccessToken() {
  tokenPromise ??= getSession()
    .then(session => session?.accessToken)
    .catch(() => {
      tokenPromise = undefined;
      return undefined;
    });
  return tokenPromise;
}

// For client components (effects, event handlers, React Query, ...)
export const api = createApi(getAccessToken);
