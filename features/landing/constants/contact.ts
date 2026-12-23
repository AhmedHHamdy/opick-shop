// Contact details from the Opick business card. Change them here and the whole page updates.
export const CONTACT = {
  // International format without '+' or spaces, as wa.me expects
  whatsapp: '249929970099',
  phoneDisplay: '+249 92 997 0099',
  instagram: 'opick.shop',
  website: 'opick.com',
} as const;

export const INSTAGRAM_URL = `https://instagram.com/${CONTACT.instagram}`;

export function whatsappUrl(message: string) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

// In-page section anchors shared by the nav, footer and CTAs
export const SECTIONS = {
  order: 'order',
  how: 'how',
  stores: 'stores',
  packaging: 'packaging',
  faq: 'faq',
} as const;
