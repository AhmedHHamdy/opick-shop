export type StoreCategory = 'marketplace' | 'fashion' | 'beauty' | 'fragrance' | 'wellness';

export type StoreFilter = 'all' | 'marketplace' | 'fashion' | 'beauty' | 'fragrance';

export type Store = {
  id: string;
  name: { en: string; ar: string };
  url: string;
  hosts: string[];
  category: StoreCategory;
  bg: string;
  fg: string;
  accent: string;
  // How the store name is set on its tile
  wordmark: 'lower' | 'plain' | 'upper' | 'spaced' | 'serif';
};
