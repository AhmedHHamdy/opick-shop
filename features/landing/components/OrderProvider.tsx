'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { MAX_PRODUCTS, type Product } from '../lib/order';

type OrderContextValue = {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  // The finished message while the customer is checking it, null while they're filling in the form
  message: string | null;
  setMessage: (message: string | null) => void;
  addLink: (link: string) => void;
};

const OrderContext = createContext<OrderContextValue | null>(null);

export function newProduct(link = ''): Product {
  return { id: crypto.randomUUID(), link, quantity: 1, details: '' };
}

// Shares the order between the hero's paste box and the order form further down the page
export function OrderProvider({ children }: { children: React.ReactNode }) {
  // A fixed id for the first row: a random one would differ between the server's HTML and the browser
  const [products, setProducts] = useState<Product[]>([{ id: 'first', link: '', quantity: 1, details: '' }]);
  const [message, setMessage] = useState<string | null>(null);

  const addLink = useCallback((link: string) => {
    setMessage(null);
    setProducts(current => {
      if (current.some(product => product.link === link)) return current;
      const empty = current.find(product => !product.link.trim());
      if (empty) return current.map(product => (product === empty ? { ...product, link } : product));
      return current.length < MAX_PRODUCTS ? [...current, newProduct(link)] : current;
    });
  }, []);

  const value = useMemo(() => ({ products, setProducts, message, setMessage, addLink }), [products, message, addLink]);
  return <OrderContext value={value}>{children}</OrderContext>;
}

export function useOrder() {
  const order = useContext(OrderContext);
  if (!order) throw new Error('useOrder must be used inside <OrderProvider>');
  return order;
}
