import 'server-only';
import { z } from 'zod';
import { LIMITS, MAX_PRODUCTS } from './order';
import { parseProductLink, withoutTracking } from './product-link';

const linksSchema = z.array(z.string().max(LIMITS.link)).max(MAX_PRODUCTS);
const responseSchema = z.object({ shorturl: z.string().regex(/^https:\/\/is\.gd\/\w+$/) });

// Shorter than this (amzn.to/…, a.co/…) isn't worth shortening again
const SHORT_ENOUGH = 35;

// is.gd asks apps not to send the same link twice; this covers customers who edit and review again
const cache = new Map<string, string>();
const CACHE_SIZE = 500;

async function shortenLink(input: string): Promise<string | null> {
  const url = parseProductLink(input);
  if (!url) return null;
  const link = withoutTracking(url);
  if (link.length <= SHORT_ENOUGH) return link;

  const known = cache.get(link);
  if (known) return known;

  try {
    const response = await fetch(`https://is.gd/create.php?format=json&url=${encodeURIComponent(link)}`, {
      signal: AbortSignal.timeout(4000),
    });
    // On an error (busy, over about 200 links an hour) there is no `shorturl`, so this throws
    const { shorturl } = responseSchema.parse(await response.json());
    if (cache.size >= CACHE_SIZE) cache.clear();
    cache.set(link, shorturl);
    return shorturl;
  } catch (error) {
    console.error('Shortening a link failed:', error instanceof Error ? error.name : 'unknown error');
    return null;
  }
}

// Turns product links into tiny ones ('https://is.gd/aEcmV4') that open the same page. Free, no key, and
// the links never expire. A null means "couldn't", and the order then uses cleanLink() instead.
// TinyURL is not a drop-in replacement: it sends visitors through an advertising redirect.
export async function shortenLinks(links: string[]): Promise<(string | null)[]> {
  const parsed = linksSchema.safeParse(links);
  if (!parsed.success) return [];
  return Promise.all(parsed.data.map(shortenLink));
}
