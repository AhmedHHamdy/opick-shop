import { env } from '@/core/config/env';

// Shared fetch core. Import the ready-made instances instead of this file:
//   server (RSC, route handlers, server actions) → '@/core/lib/http.server'
//   client components                            → '@/core/lib/http.client'

type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions extends Omit<RequestInit, 'method' | 'body'> {
  // Appended as ?key=value; null/undefined are skipped, arrays repeat the key
  query?: Record<string, QueryValue | QueryValue[]>;
  // Milliseconds before the request is aborted
  timeout?: number;
}

export interface HttpClientConfig {
  // Returns the bearer token to send, or undefined for an anonymous request
  getToken?: () => Promise<string | undefined>;
}

// Thrown for any non-2xx response. `data` is the parsed response body.
export class HttpError<T = unknown> extends Error {
  readonly status: number;
  readonly data: T;

  constructor(status: number, data: T, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.data = data;
  }
}

const DEFAULT_TIMEOUT = 15_000;

// 'users/1' or '/users/1' → `${NEXT_PUBLIC_BASE_URL}/users/1`; absolute URLs are left as-is
function buildUrl(path: string, query?: RequestOptions['query']) {
  const url = new URL(/^https?:\/\//.test(path) ? path : `${env.NEXT_PUBLIC_BASE_URL}/${path.replace(/^\/+/, '')}`);

  for (const [key, value] of Object.entries(query ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== null && item !== undefined) url.searchParams.append(key, String(item));
    }
  }

  return url;
}

// FormData, Blob, etc. are sent as-is (fetch sets the Content-Type); plain objects become JSON
function serializeBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body === undefined) return undefined;
  if (
    typeof body === 'string' ||
    body instanceof FormData ||
    body instanceof Blob ||
    body instanceof URLSearchParams ||
    body instanceof ArrayBuffer
  ) {
    return body;
  }

  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  return JSON.stringify(body);
}

async function parseBody(res: Response): Promise<unknown> {
  if (res.status === 204 || res.status === 205) return undefined;

  const text = await res.text();
  if (!text) return undefined;
  if (!res.headers.get('Content-Type')?.includes('json')) return text;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// Backend errors look like { status: false, message: '...' }
function errorMessage(data: unknown, fallback: string) {
  if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') return data.message;
  return fallback;
}

export function createHttpClient({ getToken }: HttpClientConfig = {}) {
  async function request<T>(method: string, path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    const { query, timeout = DEFAULT_TIMEOUT, headers: initHeaders, signal, ...init } = options;

    const headers = new Headers(initHeaders);
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');

    const token = await getToken?.();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const timeoutSignal = AbortSignal.timeout(timeout);
    const res = await fetch(buildUrl(path, query), {
      ...init,
      method,
      headers,
      body: serializeBody(body, headers),
      signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal,
    });

    const data = await parseBody(res);
    if (!res.ok)
      throw new HttpError(res.status, data, errorMessage(data, `${method} ${path} failed with ${res.status}`));

    return data as T;
  }

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('POST', path, body, options),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PUT', path, body, options),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PATCH', path, body, options),
    delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, undefined, options),
  };
}

export type HttpClient = ReturnType<typeof createHttpClient>;

// `api.get(...)` sends the token from getToken; `api.public.get(...)` never does
export function createApi(getToken: NonNullable<HttpClientConfig['getToken']>) {
  return { ...createHttpClient({ getToken }), public: createHttpClient() };
}
