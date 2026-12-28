import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shortenLinks } from './shorten-link';

vi.mock('server-only', () => ({}));

const long = (id: number) => `https://ar.shein.com/Satin-Midi-Dress-p-${id}.html`;

function mockIsGd(body: unknown, status = 200) {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('shortenLinks', () => {
  it('shortens the link without its tracking, and asks only once for the same link', async () => {
    const fetchMock = mockIsGd({ shorturl: 'https://is.gd/abc123' });
    await expect(shortenLinks([`${long(1)}?utm_source=x&size=M`])).resolves.toEqual(['https://is.gd/abc123']);
    await expect(shortenLinks([`${long(1)}?size=M`])).resolves.toEqual(['https://is.gd/abc123']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      `https://is.gd/create.php?format=json&url=${encodeURIComponent(`${long(1)}?size=M`)}`
    );
  });

  it('keeps links that are already short', async () => {
    const fetchMock = mockIsGd({});
    await expect(shortenLinks(['https://amzn.to/3xYz'])).resolves.toEqual(['https://amzn.to/3xYz']);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['the limit is reached', { errorcode: 3, errormessage: 'rate limit' }, 502],
    ['the reply points somewhere else', { shorturl: 'https://evil.example/x' }, 200],
  ])('returns null when %s', async (_case, body, status) => {
    mockIsGd(body, status);
    await expect(shortenLinks([long(2)])).resolves.toEqual([null]);
  });

  it('returns null when is.gd cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')));
    await expect(shortenLinks([long(3)])).resolves.toEqual([null]);
  });

  it('ignores bad input', async () => {
    const fetchMock = mockIsGd({});
    await expect(shortenLinks(['not a link'])).resolves.toEqual([null]);
    await expect(shortenLinks(Array(6).fill(long(4)))).resolves.toEqual([]);
    await expect(shortenLinks([undefined as unknown as string])).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
