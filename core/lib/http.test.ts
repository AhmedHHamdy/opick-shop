import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApi, createHttpClient, HttpError } from './http';

vi.mock('@/core/config/env', () => ({ env: { NEXT_PUBLIC_BASE_URL: 'https://api.test' } }));

function mockFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createHttpClient', () => {
  it('builds the URL from the base URL and query, skipping empty values', async () => {
    const fetchMock = mockFetch(json({ ok: true }));

    await createHttpClient().get('/users', { query: { page: 2, tags: ['a', 'b'], q: undefined } });

    expect(String(fetchMock.mock.calls[0][0])).toBe('https://api.test/users?page=2&tags=a&tags=b');
  });

  it('sends the bearer token when getToken returns one', async () => {
    const fetchMock = mockFetch(json({}));

    await createHttpClient({ getToken: async () => 'abc' }).get('me');

    const headers = fetchMock.mock.calls[0][1]?.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer abc');
  });

  it('sends no Authorization header without a token', async () => {
    const fetchMock = mockFetch(json({}));

    await createHttpClient({ getToken: async () => undefined }).get('me');

    const headers = fetchMock.mock.calls[0][1]?.headers as Headers;
    expect(headers.has('Authorization')).toBe(false);
  });

  it('serializes plain objects as JSON and leaves FormData alone', async () => {
    const fetchMock = mockFetch(json({}));
    const http = createHttpClient();

    await http.post('items', { name: 'x' });
    const [, jsonInit] = fetchMock.mock.calls[0];
    expect(jsonInit?.method).toBe('POST');
    expect(jsonInit?.body).toBe('{"name":"x"}');
    expect((jsonInit?.headers as Headers).get('Content-Type')).toBe('application/json');

    fetchMock.mockResolvedValue(json({}));
    const form = new FormData();
    await http.patch('items/1', form);
    const [, formInit] = fetchMock.mock.calls[1];
    expect(formInit?.body).toBe(form);
    expect((formInit?.headers as Headers).has('Content-Type')).toBe(false);
  });

  it('returns parsed JSON, and undefined for 204', async () => {
    mockFetch(json({ id: 1 }));
    await expect(createHttpClient().get<{ id: number }>('items/1')).resolves.toEqual({ id: 1 });

    mockFetch(new Response(null, { status: 204 }));
    await expect(createHttpClient().delete('items/1')).resolves.toBeUndefined();
  });

  it('throws HttpError with the status, body and backend message', async () => {
    mockFetch(json({ status: false, message: 'Not allowed' }, 403));

    const error = await createHttpClient()
      .put('items/1', {})
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({
      status: 403,
      message: 'Not allowed',
      data: { status: false, message: 'Not allowed' },
    });
  });
});

describe('createApi', () => {
  it('sends the token from api, and never from api.public', async () => {
    const fetchMock = mockFetch(json({}));
    const getToken = vi.fn(async () => 'abc');
    const api = createApi(getToken);

    await api.get('orders');
    fetchMock.mockResolvedValue(json({}));
    await api.public.get('banners');

    expect((fetchMock.mock.calls[0][1]?.headers as Headers).get('Authorization')).toBe('Bearer abc');
    expect((fetchMock.mock.calls[1][1]?.headers as Headers).has('Authorization')).toBe(false);
    expect(getToken).toHaveBeenCalledTimes(1);
  });
});
