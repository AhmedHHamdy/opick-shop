'use server';

import { shortenLinks } from '../lib/shorten-link';
import { summarizeOrder } from './summarize-order';

// Everything the WhatsApp message needs from the server. One action, because Next.js runs actions
// called from the browser one after another, and the customer would wait for both.
// Neither part can fail the order: without them the message has no recap and longer links.
export async function prepareOrder(order: Parameters<typeof summarizeOrder>[0]) {
  const [summary, shortLinks] = await Promise.all([
    summarizeOrder(order),
    // Server actions can be called with anything, so don't trust the type
    shortenLinks(Array.isArray(order?.products) ? order.products.map(product => product?.link) : []),
  ]);
  return { summary, shortLinks };
}
