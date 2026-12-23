# Opick — landing page

Opick is a personal shopping service in Saudi Arabia: the customer sends a product link from a store
(Amazon, noon, SHEIN, Sephora, iHerb…), Opick buys it, repacks it in Opick packaging and delivers it.

This repo is the landing page. It's built on our Next.js template (Next 16, next-intl, Tailwind 4, NextAuth),
so login and a vendor dashboard can be added later without restructuring.

## Run it

```bash
cp .env.example .env.local   # fill in AUTH_SECRET and NEXT_PUBLIC_BASE_URL
npm install
npm run dev                  # http://localhost:3000 (English), /ar (Arabic)
```

`AUTH_SECRET` and `NEXT_PUBLIC_BASE_URL` are required by the template's env check even though the landing page
doesn't use a backend yet. Any URL works for `NEXT_PUBLIC_BASE_URL` until there is an API.

## What's on the page

Hero with a "paste a link" box → store marquee → scroll statement → how it works (stacking cards) →
store grid with filters → packaging gallery (pinned horizontal scroll) → why Opick → FAQ → final CTA → footer.

The paste box is the current ordering flow: it reads the link (also out of an app's "share" text), detects the store,
and opens WhatsApp with the link pre-filled. Replace it with the real order form when it exists.

Everything is in English and Arabic (RTL). Animations use `motion` and `lenis` (smooth scroll), and are turned off
for visitors who prefer reduced motion.

## Where to change things

| What                                           | File                                                  |
| ---------------------------------------------- | ----------------------------------------------------- |
| All text (EN / AR)                             | `messages/en.json`, `messages/ar.json`                |
| Stores: names, links, colours, category        | `features/landing/constants/stores.ts`                |
| WhatsApp, phone, Instagram, website            | `features/landing/constants/contact.ts`               |
| Brand colours and fonts                        | `styles/theme.css`, `app/[locale]/layout.tsx`         |
| Logo (traced SVG — swap for the official file) | `features/landing/components/Logo.tsx`                |
| Section order                                  | `app/[locale]/page.tsx`                               |
| Photos                                         | `public/images/` (cropped from `docs/brand-posters/`) |

## Scripts

`npm run dev` · `npm run build` · `npm run lint` · `npm run format` · `npm test`
