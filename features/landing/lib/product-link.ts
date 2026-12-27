import { findStoreByUrl } from '../constants/stores';

// Pulls a URL out of whatever was pasted: a bare link, 'amazon.sa/dp/…' without
// https, or a "share" message from a shopping app that has a link inside it.
export function parseProductLink(input: string): URL | null {
  const text = input.trim();
  if (!text) return null;

  const candidate = text.match(/https?:\/\/[^\s]+/i)?.[0] ?? (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(text) ? text : null);
  if (!candidate) return null;

  try {
    const url = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
    return url.hostname.includes('.') ? url : null;
  } catch {
    return null;
  }
}

const TRACKING_PARAMS = /^(utm_\w+|fbclid|gclid|igshid|ref|ref_)$/i;

// Drops ad-tracking parameters so links stay short in WhatsApp. Everything else is kept:
// stores use the query for the chosen size or colour.
export function cleanLink(url: URL): string {
  const clean = new URL(url);
  for (const key of [...clean.searchParams.keys()]) {
    if (TRACKING_PARAMS.test(key)) clean.searchParams.delete(key);
  }
  return clean.toString();
}

// 'شي إن' for a known store, otherwise the site's address
export function storeNameFor(url: URL, locale: 'en' | 'ar'): string {
  return findStoreByUrl(url)?.name[locale] ?? url.hostname.replace(/^www\./, '');
}
