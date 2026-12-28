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
        'https://ar.shein.com/-p-1.html',
        '',
        '*customer*',
        'name: Sara',
        'phone: \u200e+249912345678',
        'city: Port Sudan',
        'address: Transit area',
      ].join('\n')
    );
  });

  it('uses the short links it is given and falls back to the store link', () => {
    const message = buildOrderMessage({
      products: [product, { ...product, id: 'b', link: 'https://ar.shein.com/Bag-p-2.html' }],
      customer,
      summary: null,
      shortLinks: ['https://is.gd/abc123', null],
      labels,
      locale: 'en',
    });
    expect(message.match(/https:\S+/g)).toEqual(['https://is.gd/abc123', 'https://ar.shein.com/-p-2.html']);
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

  it.each([
    [
      'https://www.amazon.sa/-/en/Apple-AirPods-Pro/dp/B0CHWRXH8B/ref=sr_1_1?crid=2X&keywords=airpods&qid=17&th=1',
      'https://www.amazon.sa/dp/B0CHWRXH8B?th=1',
    ],
    ['https://www.amazon.sa/gp/product/B0CHWRXH8B?smid=A1&pd_rd_w=x', 'https://www.amazon.sa/dp/B0CHWRXH8B?smid=A1'],
    [
      'https://www.noon.com/saudi-en/playstation-5-console/N70214354V/p/?o=ac3f8a&shareId=1b2c',
      'https://www.noon.com/saudi-en/N70214354V/p/?o=ac3f8a',
    ],
    ['https://www.noon.com/saudi-en/N70214354V/p/', 'https://www.noon.com/saudi-en/N70214354V/p/'],
    [
      'https://ar.shein.com/Satin-Midi-Dress-p-39521541-cat-1727.html?src_identifier=fc&mallCode=1&main_attr=27_739',
      'https://ar.shein.com/-p-39521541.html?main_attr=27_739',
    ],
    [
      'https://www.temu.com/sa/wireless-mouse-g-601099513224343.html?_oak_mp_inf=x&refer_page_sn=1',
      'https://www.temu.com/sa/-g-601099513224343.html',
    ],
    [
      'https://www.temu.com/goods.html?_bg_fs=1&goods_id=601102486859949&sku_id=17',
      'https://www.temu.com/goods.html?goods_id=601102486859949&sku_id=17',
    ],
    [
      'https://www.trendyol.com/ar/brand/dress-p-12715815?boutiqueId=651724&merchantId=968',
      'https://www.trendyol.com/ar/brand/dress-p-12715815?merchantId=968',
    ],
    ['https://sa.iherb.com/pr/now-foods-vitamin-c/698?rcode=ABC', 'https://sa.iherb.com/pr/now-foods-vitamin-c/698'],
    [
      'https://3saf.com/en/%D9%85%D8%AC%D9%85%D9%88%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D8%B3%D9%83/p171948654',
      'https://3saf.com/en/-/p171948654',
    ],
  ])('shortens %s', (input, expected) => {
    expect(cleanLink(new URL(input))).toBe(expected);
  });

  // Not product pages, or stores without a rule: changing these could open the wrong thing
  it.each([
    'https://amzn.to/3xYz',
    'https://www.amazon.sa/s?k=airpods',
    'https://onelink.shein.com/0/abc123',
    'https://laverne.com/ar/category/perfumes',
    'https://example.com/shirt?color=red&size=M',
  ])('leaves %s alone', input => {
    expect(cleanLink(new URL(input))).toBe(input);
  });
});
