import { Globe, Phone } from 'lucide-react';
import { cacheLife } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { CONTACT, INSTAGRAM_URL, SECTIONS } from '../constants/contact';
import { InstagramIcon } from './InstagramIcon';
import { OpickLogo } from './Logo';

// new Date() can't run in a prerendered page; caching it makes it part of the static output
async function getYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

export async function Footer() {
  const [t, nav, year] = await Promise.all([getTranslations('Footer'), getTranslations('Nav'), getYear()]);

  const links = [
    { href: `#${SECTIONS.how}`, label: nav('how') },
    { href: `#${SECTIONS.stores}`, label: nav('stores') },
    { href: `#${SECTIONS.packaging}`, label: nav('packaging') },
    { href: `#${SECTIONS.faq}`, label: nav('faq') },
  ];

  const contact = [
    { href: INSTAGRAM_URL, label: `@${CONTACT.instagram}`, icon: InstagramIcon, external: true },
    { href: `tel:+${CONTACT.whatsapp}`, label: CONTACT.phoneDisplay, icon: Phone, external: false },
    { href: `https://${CONTACT.website}`, label: CONTACT.website, icon: Globe, external: true },
  ];

  return (
    <footer className="relative overflow-hidden bg-ink-950 px-5 pt-20 text-lilac sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 pb-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <OpickLogo className="text-5xl" />
          <p className="mt-6 max-w-sm text-lg text-lilac/65">{t('tagline')}</p>
        </div>
        <nav className="md:col-span-3" aria-label={t('explore')}>
          <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">{t('explore')}</p>
          <ul className="mt-5 space-y-3">
            {links.map(link => (
              <li key={link.href}>
                <a href={link.href} className="text-lilac/75 transition-colors hover:text-gold">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">{t('contact')}</p>
          <ul className="mt-5 space-y-3">
            {contact.map(({ href, label, icon: Icon, external }) => (
              <li key={href}>
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="inline-flex items-center gap-2.5 text-lilac/75 transition-colors hover:text-gold"
                >
                  <Icon className="size-4" aria-hidden />
                  <span dir="ltr">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-white/10 py-6 text-sm text-lilac/45 sm:flex-row sm:justify-between">
        <p>{t('rights', { year })}</p>
      </div>

      {/* Giant hollow wordmark bleeding off the bottom */}
      <p
        aria-hidden
        dir="ltr"
        className="pointer-events-none -mb-[4vw] text-center font-display text-[28vw] leading-[0.8] text-outline uppercase select-none"
      >
        Opick
      </p>
    </footer>
  );
}
