import 'server-only';
import { cache } from 'react';
import { auth } from '@/auth';
import { createApi } from './http';

// Read the session once per request, however many api calls a render makes
const getAccessToken = cache(async () => (await auth())?.accessToken);

// For server components, route handlers and server actions.
// `api` reads the session cookie, so the page renders dynamically; `api.public` does not.
export const api = createApi(getAccessToken);
