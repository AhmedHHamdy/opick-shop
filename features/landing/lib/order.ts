import { cleanLink, parseProductLink, storeNameFor } from './product-link';

export const MAX_PRODUCTS = 5;
export const MAX_QUANTITY = 20;
export const LIMITS = { link: 1500, details: 200, name: 80, phone: 25, city: 60, address: 250, notes: 400 } as const;

export type Product = { id: string; link: string; quantity: number; details: string };
export type Customer = { name: string; phone: string; city: string; address: string; notes: string };

export type OrderError = 'required' | 'link' | 'phone';
// Keyed by field name; products use 'link-<product id>'
export type OrderErrors = Record<string, OrderError>;

export const EMPTY_CUSTOMER: Customer = { name: '', phone: '', city: '', address: '', notes: '' };

// '٠٩١٢' or '۰۹۱۲' → '0912'
export function toLatinDigits(text: string): string {
  return text.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 0xf));
}

// Returns the number in international form ('+249912345678'), or null if we can't tell which it is.
// Numbers without a country code are read as Sudanese (09… / 01…).
export function normalizePhone(input: string): string | null {
  const digits = toLatinDigits(input)
    .replace(/[\s().-]/g, '')
    .replace(/^00/, '+');

  if (/^0?[19]\d{8}$/.test(digits)) return `+249${digits.replace(/^0/, '')}`;
  // '+249 091…': the local 0 kept after the country code
  if (/^\+?2490[19]\d{8}$/.test(digits)) return `+249${digits.replace(/^\+?2490/, '')}`;
  if (/^\+?249/.test(digits)) return /^\+?249[19]\d{8}$/.test(digits) ? `+${digits.replace('+', '')}` : null;
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  if (/^[1-9]\d{10,14}$/.test(digits)) return `+${digits}`;
  return null;
}

export function validateOrder(products: Product[], customer: Customer): OrderErrors {
  const errors: OrderErrors = {};
  for (const product of products) {
    if (!product.link.trim()) errors[`link-${product.id}`] = 'required';
    else if (!parseProductLink(product.link)) errors[`link-${product.id}`] = 'link';
  }
  for (const field of ['name', 'phone', 'city', 'address'] as const) {
    if (!customer[field].trim()) errors[field] = 'required';
  }
  if (!errors.phone && !normalizePhone(customer.phone)) errors.phone = 'phone';
  return errors;
}

export type MessageLabels = Record<
  | 'heading'
  | 'summary'
  | 'products'
  | 'quantity'
  | 'details'
  | 'customer'
  | 'name'
  | 'phone'
  | 'city'
  | 'address'
  | 'notes',
  string
>;

// Customer text goes on one line and loses WhatsApp's formatting marks, so it can't imitate our headings
function plain(text: string): string {
  return text
    .replace(/[*_~`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Invisible left-to-right mark: without it, Arabic text shows the number as '249912345678+'
const LTR_MARK = '\u200e';

// The WhatsApp message. The exact details always come from the form; `summary` is the AI's
// recap on top and is simply left out when there isn't one.
export function buildOrderMessage(order: {
  products: Product[];
  customer: Customer;
  summary: string | null;
  // Same order as `products`; a missing or null one falls back to the store's own link
  shortLinks?: (string | null)[];
  labels: MessageLabels;
  locale: 'en' | 'ar';
}): string {
  const { products, customer, summary, shortLinks, labels, locale } = order;
  const lines = [`*${labels.heading}*`];

  if (summary) lines.push('', `*${labels.summary}*`, plain(summary));

  lines.push('', `*${labels.products}*`);
  products.forEach((product, i) => {
    const url = parseProductLink(product.link);
    if (!url) return;
    lines.push(`${i + 1}. ${storeNameFor(url, locale)} — ${labels.quantity}: ${product.quantity}`);
    if (product.details.trim()) lines.push(`${labels.details}: ${plain(product.details)}`);
    lines.push(shortLinks?.[i] ?? cleanLink(url));
  });

  lines.push('', `*${labels.customer}*`);
  for (const field of ['name', 'phone', 'city', 'address', 'notes'] as const) {
    const value = field === 'phone' ? LTR_MARK + (normalizePhone(customer.phone) ?? customer.phone) : customer[field];
    if (value.trim()) lines.push(`${labels[field]}: ${plain(value)}`);
  }
  return lines.join('\n');
}
