import { type Store, type StoreFilter } from '../types';

// The stores printed on the Opick platforms card. Tiles use each store's name and
// colours as plain text, not their logo files.
// `hosts` lets the paste box recognise which store a link belongs to.
export const STORES: Store[] = [
  {
    id: 'amazon',
    name: { en: 'amazon', ar: 'أمازون' },
    url: 'https://www.amazon.sa',
    hosts: ['amazon.sa', 'amazon.com', 'amazon.ae', 'amzn.to', 'amzn.eu', 'a.co'],
    category: 'marketplace',
    bg: '#131A22',
    fg: '#FFFFFF',
    accent: '#FF9900',
    wordmark: 'lower',
  },
  {
    id: 'noon',
    name: { en: 'noon', ar: 'نون' },
    url: 'https://www.noon.com/saudi-en/',
    hosts: ['noon.com'],
    category: 'marketplace',
    bg: '#FEEE00',
    fg: '#111111',
    accent: '#111111',
    wordmark: 'lower',
  },
  {
    id: 'shein',
    name: { en: 'SHEIN', ar: 'شي إن' },
    url: 'https://ar.shein.com',
    hosts: ['shein.com', 'shein.top', 'onelink.shein.com'],
    category: 'fashion',
    bg: '#FFFFFF',
    fg: '#000000',
    accent: '#000000',
    wordmark: 'upper',
  },
  {
    id: 'temu',
    name: { en: 'TEMU', ar: 'تيمو' },
    url: 'https://www.temu.com/sa',
    hosts: ['temu.com', 'temu.to'],
    category: 'marketplace',
    bg: '#FB7701',
    fg: '#FFFFFF',
    accent: '#FFFFFF',
    wordmark: 'upper',
  },
  {
    id: 'trendyol',
    name: { en: 'trendyol', ar: 'ترينديول' },
    url: 'https://www.trendyol.com/ar/sa',
    hosts: ['trendyol.com', 'trendyol.sa', 'ty.gl'],
    category: 'fashion',
    bg: '#F27A1A',
    fg: '#FFFFFF',
    accent: '#FFFFFF',
    wordmark: 'lower',
  },
  {
    id: 'sephora',
    name: { en: 'SEPHORA', ar: 'سيفورا' },
    url: 'https://www.sephora.sa',
    hosts: ['sephora.sa', 'sephora.me', 'sephora.com', 'sephora.ae'],
    category: 'beauty',
    bg: '#0B0B0B',
    fg: '#FFFFFF',
    accent: '#FFFFFF',
    wordmark: 'spaced',
  },
  {
    id: 'iherb',
    name: { en: 'iHerb', ar: 'آي هيرب' },
    url: 'https://sa.iherb.com',
    hosts: ['iherb.com', 'iherb.co'],
    category: 'wellness',
    bg: '#4F8A10',
    fg: '#FFFFFF',
    accent: '#C7E59B',
    wordmark: 'plain',
  },
  {
    id: 'yesstyle',
    name: { en: 'YESSTYLE', ar: 'يس ستايل' },
    url: 'https://www.yesstyle.com',
    hosts: ['yesstyle.com'],
    category: 'beauty',
    bg: '#E9ECE4',
    fg: '#3F5A34',
    accent: '#3F5A34',
    wordmark: 'spaced',
  },
  {
    id: 'niceone',
    name: { en: 'NICE ONE', ar: 'نايس ون' },
    url: 'https://niceonesa.com',
    hosts: ['niceonesa.com', 'niceone.com'],
    category: 'beauty',
    bg: '#1E1E1E',
    fg: '#FFFFFF',
    accent: '#F5C6D6',
    wordmark: 'upper',
  },
  {
    id: 'daralamirat',
    name: { en: 'Dar Al Amirat', ar: 'دار الأميرات' },
    url: 'https://daralamirat.com.sa',
    hosts: ['daralamirat.com.sa', 'daralamirat.com'],
    category: 'beauty',
    bg: '#6D74B6',
    fg: '#FFFFFF',
    accent: '#E5E7FF',
    wordmark: 'serif',
  },
  {
    id: 'laverne',
    name: { en: 'LAVERNE', ar: 'لافيرن' },
    url: 'https://laverne.com',
    hosts: ['laverne.com'],
    category: 'fragrance',
    bg: '#F4EFE6',
    fg: '#1B1712',
    accent: '#1B1712',
    wordmark: 'serif',
  },
  {
    id: 'assaf',
    name: { en: 'ASSAF', ar: 'عساف' },
    url: 'https://3saf.com',
    hosts: ['3saf.com', 'assaf.com'],
    category: 'fragrance',
    bg: '#0E0E0E',
    fg: '#F2E6CF',
    accent: '#C9A86A',
    wordmark: 'spaced',
  },
];

export const STORE_FILTERS: StoreFilter[] = ['all', 'marketplace', 'fashion', 'beauty', 'fragrance'];

// Wellness stores (iHerb) are shown under the Beauty filter
export function matchesFilter(store: Store, filter: StoreFilter) {
  if (filter === 'all') return true;
  if (filter === 'beauty') return store.category === 'beauty' || store.category === 'wellness';
  return store.category === filter;
}

// 'https://sa.iherb.com/pr/...' → the iHerb entry
export function findStoreByUrl(url: URL) {
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  return STORES.find(store => store.hosts.some(h => host === h || host.endsWith(`.${h}`)));
}
