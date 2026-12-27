'use client';

import { ArrowDown } from 'lucide-react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useRef } from 'react';
import { SECTIONS } from '../constants/contact';
import { STORES } from '../constants/stores';
import { OpickMark } from './Logo';
import { PasteLink } from './PasteLink';
import { EASE_OUT, MaskedLines } from './Reveal';

// Hero animations start once the intro curtain has lifted
const INTRO = 1.15;
const PREVIEW_STORES = STORES.slice(0, 5);

export function Hero() {
  const t = useTranslations('Hero');
  const locale = useLocale() as 'en' | 'ar';
  const ref = useRef<HTMLElement>(null);

  // Parallax: the photos drift at different speeds as the hero scrolls away
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const backY = useTransform(progress, [0, 1], ['0%', '22%']);
  const frontY = useTransform(progress, [0, 1], ['0%', '-35%']);
  const badgeY = useTransform(progress, [0, 1], ['0%', '-80%']);
  const textY = useTransform(progress, [0, 1], ['0%', '18%']);
  const fade = useTransform(progress, [0, 0.7], [1, 0]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative isolate overflow-hidden bg-plum-950 text-lilac"
      aria-labelledby="hero-title"
    >
      {/* Background: brand dots, a warm glow and grain */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-polka-soft [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_75%)] opacity-70" />
        <div className="absolute -start-40 -top-40 size-[42rem] rounded-full bg-plum-700/60 blur-[140px]" />
        <div className="absolute end-[-10rem] bottom-[-14rem] size-[36rem] rounded-full bg-gold/20 blur-[140px]" />
        <div className="absolute inset-0 bg-grain opacity-[0.12] mix-blend-overlay" />
      </div>

      <div className="mx-auto grid min-h-svh max-w-7xl grid-cols-1 items-center gap-14 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-24">
        <motion.div className="lg:col-span-7" style={{ y: textY, opacity: fade }}>
          <motion.p
            className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.06] py-2 ps-3 pe-4 text-xs font-medium text-lilac/85 backdrop-blur-sm sm:text-sm"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: INTRO, duration: 0.7, ease: EASE_OUT }}
          >
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping-soft rounded-full bg-gold" />
              <span className="relative size-2 rounded-full bg-gold" />
            </span>
            {t('eyebrow')}
          </motion.p>

          <h1
            id="hero-title"
            className="mt-6 font-display text-[clamp(3.25rem,min(9vw,12vh),7.25rem)] leading-[0.92] font-normal uppercase rtl:text-[clamp(2.6rem,min(6.4vw,8.4vh),5.25rem)]"
          >
            <MaskedLines
              animateOnMount
              delay={INTRO + 0.1}
              lines={[
                { text: t('line1'), className: 'text-lilac' },
                { text: t('line2'), className: 'text-lilac-300' },
                { text: t('line3'), className: 'text-gold' },
              ]}
            />
          </h1>

          <motion.p
            className="mt-6 max-w-xl text-base leading-relaxed text-lilac/75 sm:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: INTRO + 0.45, duration: 0.8, ease: EASE_OUT }}
          >
            {t('lead')}
          </motion.p>

          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: INTRO + 0.6, duration: 0.8, ease: EASE_OUT }}
          >
            <PasteLink />
          </motion.div>

          <motion.div
            className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: INTRO + 0.8, duration: 0.8 }}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs text-lilac/55">{t('worksWith')}</span>
              <ul className="flex -space-x-2 rtl:space-x-reverse">
                {PREVIEW_STORES.map(store => (
                  <li
                    key={store.id}
                    title={store.name[locale]}
                    className="grid size-8 place-items-center rounded-full text-[0.6rem] font-bold ring-2 ring-plum-950"
                    style={{ background: store.bg, color: store.fg }}
                  >
                    {store.name.en.slice(0, 1).toUpperCase()}
                  </li>
                ))}
              </ul>
              <span className="text-xs font-medium text-lilac/75">
                {t('more', { count: STORES.length - PREVIEW_STORES.length })}
              </span>
            </div>
            <a
              href={`#${SECTIONS.how}`}
              className="group inline-flex items-center gap-2 text-sm font-medium text-lilac/80 transition-colors hover:text-gold"
            >
              {t('secondary')}
              <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
            </a>
          </motion.div>
        </motion.div>

        {/* Photo collage */}
        <div className="relative mx-auto aspect-[4/5] w-full max-w-md lg:col-span-5 lg:max-w-none">
          <motion.div className="absolute inset-x-[6%] top-0 bottom-[12%]" style={{ y: backY }}>
            <motion.div
              className="relative size-full overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] ring-1 ring-white/10"
              initial={{ clipPath: 'inset(100% 0% 0% 0% round 2rem)', rotate: 0 }}
              animate={{ clipPath: 'inset(0% 0% 0% 0% round 2rem)', rotate: 3 }}
              transition={{ delay: INTRO + 0.1, duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
            >
              <motion.div
                className="absolute inset-0"
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                transition={{ delay: INTRO + 0.1, duration: 1.6, ease: EASE_OUT }}
              >
                <Image
                  src="/images/packaging.jpg"
                  alt=""
                  fill
                  preload
                  sizes="(min-width: 1024px) 36vw, 90vw"
                  className="object-cover object-[50%_40%]"
                />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-plum-950/50 via-transparent to-transparent" />
            </motion.div>
          </motion.div>

          <motion.div className="absolute start-[-4%] bottom-0 w-[52%]" style={{ y: frontY }}>
            <motion.div
              className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] border-4 border-plum-950 shadow-2xl"
              initial={{ opacity: 0, y: 80, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: -7 }}
              transition={{ delay: INTRO + 0.5, duration: 1.1, ease: EASE_OUT }}
            >
              <Image
                src="/images/clothing-tote.jpg"
                alt=""
                fill
                sizes="(min-width: 1024px) 20vw, 45vw"
                className="object-cover object-[70%_60%]"
              />
            </motion.div>
          </motion.div>

          {/* Spinning "Wrapped by Opick" badge */}
          <motion.div className="absolute end-[-2%] top-[8%] w-28 sm:w-32" style={{ y: badgeY }}>
            <motion.div
              className="relative aspect-square"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: INTRO + 0.8, duration: 0.9, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <div className="absolute inset-0 rounded-full bg-gold shadow-[0_20px_40px_-12px_rgb(255_185_1/0.55)]" />
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 animate-spin-slow text-ink"
                aria-hidden
                direction="ltr"
              >
                <defs>
                  <path id="badge-circle" d="M50 50 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0" />
                </defs>
                <text direction="ltr" className="fill-current text-[8.6px] font-semibold tracking-[0.12em] uppercase">
                  {/* Fitted to the circle's length (2π × 37), so the text goes all the way round in both languages */}
                  <textPath href="#badge-circle" textLength="230" lengthAdjust="spacingAndGlyphs">
                    {t('badge')}
                  </textPath>
                </text>
              </svg>
              <OpickMark className="absolute inset-[31%] w-[38%] text-plum" />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll cue */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-28 hidden justify-center xl:flex"
        style={{ opacity: fade }}
        aria-hidden
      >
        <div className="flex h-11 w-6 justify-center rounded-full border border-lilac/30 pt-2">
          <motion.span
            className="h-2 w-1 rounded-full bg-gold"
            animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </section>
  );
}
