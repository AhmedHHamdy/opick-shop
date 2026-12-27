import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { summarizeOrder } from './summarize-order';

const { env, requestHeaders } = vi.hoisted(() => ({
  env: { GEMINI_API_KEY: 'test-key' as string | undefined, GEMINI_MODEL: 'test-model' },
  requestHeaders: new Map<string, string>(),
}));
vi.mock('@/core/config/env', () => ({ env }));
vi.mock('next/headers', () => ({ headers: async () => requestHeaders }));

const order = {
  locale: 'en' as const,
  notes: 'Call me on +249 91 234 5678 or sara@mail.com, it is a gift',
  products: [{ link: 'https://ar.shein.com/Satin-Dress-p-1.html?token=secret', quantity: 1, details: 'M' }],
};

function mockGemini(body: unknown, status = 200) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const reply = (text: string, finishReason = 'STOP') => ({
  candidates: [{ finishReason, content: { parts: [{ text }] } }],
});

beforeEach(() => {
  env.GEMINI_API_KEY = 'test-key';
  requestHeaders.clear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('summarizeOrder', () => {
  it('returns the recap', async () => {
    const fetchMock = mockGemini(reply(' One satin dress from SHEIN. '));
    await expect(summarizeOrder(order)).resolves.toBe('One satin dress from SHEIN.');
    expect(fetchMock.mock.calls[0][0]).toContain('/models/test-model:generateContent');
  });

  it('never sends contact details or link queries to Google', async () => {
    const fetchMock = mockGemini(reply('ok'));
    await summarizeOrder(order);
    const body = String(fetchMock.mock.calls[0][1]?.body);
    expect(body).toContain('it is a gift');
    expect(body).toContain('Satin-Dress');
    expect(body).not.toMatch(/234|sara@|secret/);
  });

  it.each([
    ['the free quota is used up', {}, 429],
    ['the reply is cut off', reply('One sat', 'MAX_TOKENS'), 200],
    ['the reply is blocked', { promptFeedback: { blockReason: 'OTHER' } }, 200],
  ])('returns null when %s', async (_case, body, status) => {
    mockGemini(body, status);
    await expect(summarizeOrder(order)).resolves.toBeNull();
  });

  it('returns null when Google cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')));
    await expect(summarizeOrder(order)).resolves.toBeNull();
  });

  it('does not call Google without a key, from a paid-only country, or with bad input', async () => {
    const fetchMock = mockGemini(reply('x'));
    requestHeaders.set('x-vercel-ip-country', 'GB');
    await expect(summarizeOrder(order)).resolves.toBeNull();
    requestHeaders.clear();
    await expect(summarizeOrder({ ...order, products: [] })).resolves.toBeNull();
    env.GEMINI_API_KEY = undefined;
    await expect(summarizeOrder(order)).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
