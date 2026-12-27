// Opick contact details. Change them here and the whole page updates.
export const CONTACT = {
  // International format without '+' or spaces, as wa.me expects
  whatsapp: '966509118403',
  phoneDisplay: '+966 50 911 8403',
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
