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

const TRACKING_PARAMS =
  /^(utm_\w+|fbclid|gclid|gbraid|wbraid|gad_\w+|srsltid|ttclid|twclid|msclkid|yclid|igshid|igsh|mc_[ce]id|_ga|_gl|ref|ref_)$/i;

// Drops ad-tracking parameters only. Everything else is kept: it may be the chosen size or colour.
export function withoutTracking(url: URL): string {
  const clean = new URL(url);
  for (const key of [...clean.searchParams.keys()]) {
    if (TRACKING_PARAMS.test(key)) clean.searchParams.delete(key);
  }
  return clean.toString();
}

// How each store's product links are shortened. `path` returns the shortest address that still opens the
// same product, or null when the link isn't a product page (a share link, a search…). `keep` lists the
// parameters that choose the size, colour or seller; the rest is tracking.
// Only add a `path` after opening the short form in a browser: a wrong one is a lost order.
type LinkRule = { path: (path: string) => string | null; keep: string[] };

// Stores built on Salla: '/ar/<long Arabic name>/p123' → '/ar/-/p123' ('/p123' alone is a dead link)
const SALLA: LinkRule = {
  path: path => {
    const [, language = '', id] = path.match(/^(\/(?:ar|en))?\/[^/]+\/(p\d+)\/?$/) ?? [];
    return id ? `${language}/-/${id}` : null;
  },
  keep: [],
};

const LINK_RULES: Record<string, LinkRule> = {
  // '/-/en/<name>/dp/B0ABCDEFGH/ref=…' → '/dp/B0ABCDEFGH'
  amazon: {
    path: path => {
      const id = path.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?=\/|$)/i)?.[1];
      return id ? `/dp/${id}` : null;
    },
    keep: ['th', 'psc', 'smid'],
  },
  // '/saudi-en/<name>/N123A/p/' → '/saudi-en/N123A/p/'
  noon: {
    path: path => {
      const [, country, sku] = path.match(/^\/([a-z]+-[a-z]{2})\/(?:[^/]+\/)?([A-Z0-9]+)\/p\/?$/i) ?? [];
      return sku ? `/${country}/${sku}/p/` : null;
    },
    keep: ['o'],
  },
  // '/<name>-p-123-cat-456.html' → '/-p-123.html'
  shein: {
    path: path => {
      const id = path.match(/-p-(\d+)(?:-cat-\d+)?\.html$/)?.[1];
      return id ? `/-p-${id}.html` : null;
    },
    keep: ['main_attr', 'attr_ids', 'skucode'],
  },
  // '/sa/<name>-g-123.html' → '/sa/-g-123.html'
  temu: {
    path: path => {
      if (/\/goods\.html$/.test(path)) return path;
      const [, country = '', id] = path.match(/^(\/[a-z]{2}(?:-[a-z]{2})?)?\/[^/]*-g-(\d+)\.html$/) ?? [];
      return id ? `${country}/-g-${id}.html` : null;
    },
    keep: ['goods_id', 'sku_id'],
  },
  // The name stays: we couldn't confirm that these two open a product without it
  trendyol: { path: path => (/-p-\d+\/?$/.test(path) ? path : null), keep: ['merchantId', 'v'] },
  iherb: { path: path => (/^\/pr\/.+\/\d+\/?$/.test(path) ? path : null), keep: [] },
  daralamirat: SALLA,
  laverne: SALLA,
  assaf: SALLA,
};

// The shortest link we can make ourselves, for when shortenLinks() (lib/shorten-link.ts) isn't available.
// Links we have no rule for only lose their tracking.
export function cleanLink(url: URL): string {
  const rule = LINK_RULES[findStoreByUrl(url)?.id ?? ''];
  const path = rule?.path(url.pathname);
  if (path) {
    const short = new URL(path, url.origin);
    for (const [key, value] of url.searchParams) {
      if (rule.keep.includes(key)) short.searchParams.append(key, value);
    }
    return short.toString();
  }

  return withoutTracking(url);
}

// 'شي إن' for a known store, otherwise the site's address
export function storeNameFor(url: URL, locale: 'en' | 'ar'): string {
  return findStoreByUrl(url)?.name[locale] ?? url.hostname.replace(/^www\./, '');
}
