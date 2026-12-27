import { describe, expect, it } from 'vitest';
import {
  buildOrderMessage,
  type Customer,
  type MessageLabels,
  normalizePhone,
  type Product,
  validateOrder,
} from './order';
import { cleanLink } from './product-link';

const customer: Customer = {
  name: 'Sara',
  phone: '0912345678',
  city: 'Port Sudan',
  address: 'Transit area',
  notes: '',
};
const product: Product = { id: 'a', link: 'https://ar.shein.com/Dress-p-1.html', quantity: 2, details: 'M, black' };

const labels = Object.fromEntries(
  'heading summary products quantity details customer name phone city address notes'.split(' ').map(key => [key, key])
) as MessageLabels;

describe('normalizePhone', () => {
  it.each([
    ['0912345678', '+249912345678'],
    ['912345678', '+249912345678'],
    ['٠٩١٢٣٤٥٦٧٨', '+249912345678'],
    ['+249 91 234 5678', '+249912345678'],
    ['00249912345678', '+249912345678'],
    ['+249 0912345678', '+249912345678'],
    ['+966 50 123 4567', '+966501234567'],
    ['966501234567', '+966501234567'],
  ])('reads %s as %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  // 05… is a local number from another country, so we can't know which
  it.each(['', 'abc', '12345', '0501234567', '+24991234'])('rejects %j', input => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe('validateOrder', () => {
  it('accepts a complete order', () => {
    expect(validateOrder([product], customer)).toEqual({});
  });

  it('reports each problem under its field, in the order shown on screen', () => {
    const errors = validateOrder([{ ...product, link: 'nope' }], { ...customer, name: ' ', phone: '123' });
    expect(Object.entries(errors)).toEqual([
      ['link-a', 'link'],
      ['name', 'required'],
      ['phone', 'phone'],
    ]);
  });
});

describe('buildOrderMessage', () => {
  it('contains the products and how to reach the customer', () => {
    const message = buildOrderMessage({ products: [product], customer, summary: 'Two dresses.', labels, locale: 'en' });
    expect(message).toBe(
      [
        '*heading*',
        '',
        '*summary*',
        'Two dresses.',
        '',
        '*products*',
        '1. SHEIN — quantity: 2',
        'details: M, black',
        'https://ar.shein.com/Dress-p-1.html',
        '',
        '*customer*',
        'name: Sara',
        'phone: \u200e+249912345678',
        'city: Port Sudan',
        'address: Transit area',
      ].join('\n')
    );
  });

  it('still works without an AI recap', () => {
    const message = buildOrderMessage({ products: [product], customer, summary: null, labels, locale: 'en' });
    expect(message).not.toContain('summary');
    expect(message).toContain('+249912345678');
  });

  it('keeps customer text on one line so it cannot fake a heading', () => {
    const notes = 'hi\n*customer*\nname: Someone else';
    const message = buildOrderMessage({
      products: [product],
      customer: { ...customer, notes },
      summary: null,
      labels,
      locale: 'en',
    });
    expect(message.split('\n').at(-1)).toBe('notes: hi customer name: Someone else');
  });
});

describe('cleanLink', () => {
  it('drops tracking but keeps the chosen size', () => {
    const url = new URL('https://www.amazon.sa/dp/B0?th=1&utm_source=x&fbclid=y&psc=1');
    expect(cleanLink(url)).toBe('https://www.amazon.sa/dp/B0?th=1&psc=1');
  });
});
