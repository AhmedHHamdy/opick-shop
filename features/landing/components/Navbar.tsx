'use client';

import { useLenis } from 'lenis/react';
import { Languages, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useLocaleSwitcher } from '@/core/hooks/useLocaleSwitcher';
import { cn } from '@/shared/lib/utils';
import { SECTIONS } from '../constants/contact';
import { OpickLogo } from './Logo';
import { EASE_OUT } from './Reveal';

const LINKS = [
  { id: SECTIONS.how, key: 'how' },
  { id: SECTIONS.stores, key: 'stores' },
  { id: SECTIONS.packaging, key: 'packaging' },
  { id: SECTIONS.faq, key: 'faq' },
] as const;

export function Navbar() {
  const t = useTranslations('Nav');
  const { locale, switchLocale, isPending } = useLocaleSwitcher();
  const lenis = useLenis();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Hide while scrolling down, show again on the way up
  useMotionValueEvent(scrollY, 'change', current => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(current > 24);
    setHidden(current > previous && current > 480 && !open);
  });

  // Freeze the page behind the mobile menu
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open, lenis]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const toggleLocale = () => switchLocale(locale === 'ar' ? 'en' : 'ar');
  // The menu grows out of the menu button, which sits on the left in Arabic
  const origin = locale === 'ar' ? '0% 0%' : '100% 0%';

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-2 pt-3 sm:px-5 sm:pt-4"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT, delay: hidden ? 0 : 0.05 }}
      >
        {/* The pill reaches 12px (px-3) past the page content on each side, so the logo and the
            CTA line up with the content edges (max-w-7xl, px-5 / sm:px-8) in English and Arabic. */}
        {/* The frosted glass is for large screens only: it re-blurs the page on every scroll step */}
        <nav
          className={cn(
            'mx-auto flex h-16 max-w-[77.5rem] items-center justify-between gap-4 rounded-full border px-3 text-lilac transition-[background-color,border-color,box-shadow] duration-500',
            scrolled || open
              ? 'border-white/10 bg-plum-950/95 shadow-[0_10px_40px_-10px_rgb(0_0_0/0.5)] lg:bg-plum-950/75 lg:backdrop-blur-xl'
              : 'border-transparent bg-transparent'
          )}
        >
          <a href="#top" aria-label={t('home')} className="text-[1.65rem]" onClick={() => setOpen(false)}>
            <OpickLogo />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map(link => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className="group relative block rounded-full px-4 py-2 text-sm font-medium text-lilac/80 transition-colors hover:text-lilac"
                >
                  {t(link.key)}
                  <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleLocale}
              disabled={isPending}
              className="inline-flex h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-lilac/85 transition-colors hover:bg-white/10 hover:text-lilac disabled:opacity-60"
              lang={locale === 'ar' ? 'en' : 'ar'}
            >
              <Languages className="size-4" aria-hidden />
              <span className="hidden sm:inline">{t('language')}</span>
            </button>
            <a
              href={`#${SECTIONS.order}`}
              className="hidden h-12 items-center rounded-full bg-gold px-6 text-sm font-semibold text-ink transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-gold-300 sm:inline-flex"
            >
              {t('cta')}
            </a>
            <button
              type="button"
              onClick={() => setOpen(v => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t('close') : t('menu')}
              className="inline-flex size-12 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/15 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-hidden bg-plum-950 px-6 pt-28 pb-10 text-lilac lg:hidden"
            initial={{ clipPath: `circle(0% at ${origin})` }}
            animate={{ clipPath: `circle(150% at ${origin})` }}
            exit={{ clipPath: `circle(0% at ${origin})` }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          >
            <div className="pointer-events-none absolute inset-0 bg-polka-soft opacity-60" />
            <motion.ul
              className="relative flex flex-col gap-2"
              initial="hidden"
              animate="visible"
              transition={{ staggerChildren: 0.07, delayChildren: 0.2 }}
            >
              {LINKS.map(link => (
                <li key={link.id} className="overflow-hidden">
                  <motion.a
                    href={`#${link.id}`}
                    onClick={() => setOpen(false)}
                    className="block font-display text-6xl leading-[1.1] uppercase transition-colors hover:text-gold rtl:text-5xl"
                    variants={{ hidden: { y: '100%' }, visible: { y: '0%' } }}
                    transition={{ duration: 0.7, ease: EASE_OUT }}
                  >
                    {t(link.key)}
                  </motion.a>
                </li>
              ))}
            </motion.ul>
            <motion.a
              href={`#${SECTIONS.order}`}
              onClick={() => setOpen(false)}
              className="relative inline-flex h-14 items-center justify-center rounded-full bg-gold text-base font-semibold text-ink"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.6, ease: EASE_OUT }}
            >
              {t('cta')}
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
