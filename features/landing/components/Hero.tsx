'use client';

import { ArrowDown } from 'lucide-react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { type CSSProperties, useRef } from 'react';
import { useMediaQuery } from '@/core/hooks/useMediaQuery';
import { SECTIONS } from '../constants/contact';
import { STORES } from '../constants/stores';
import { OpickMark } from './Logo';
import { PasteLink } from './PasteLink';
import { MaskedLines } from './Reveal';

// Hero animations start once the intro curtain has lifted
const INTRO = 1.15;
const startAt = (seconds: number) => ({ '--in': `${seconds}s` }) as CSSProperties;
const PREVIEW_STORES = STORES.slice(0, 5);

export function Hero() {
  const t = useTranslations('Hero');
  const locale = useLocale() as 'en' | 'ar';
  const ref = useRef<HTMLElement>(null);

  // Parallax: the photos drift at different speeds as the hero scrolls away. Only on large screens, where
  // text and photos sit side by side; on phones it would repaint the whole hero on every scroll step.
  const parallax = useMediaQuery('(min-width: 1024px)');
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
      className="relative isolate overflow-hidden bg-plum-950 text-lilac offscreen-pause"
      aria-labelledby="hero-title"
    >
      {/* Background: brand dots, a warm glow and grain */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-polka-soft [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_75%)] opacity-70" />
        <div className="absolute -start-[27.5rem] -top-[27.5rem] size-[77rem] bg-glow opacity-60 [--glow:var(--color-plum-700)]" />
        <div className="absolute -end-[27.5rem] -bottom-[31.5rem] size-[71rem] bg-glow opacity-20 [--glow:var(--color-gold)]" />
        <div className="absolute inset-0 bg-grain opacity-[0.12] mix-blend-overlay max-lg:hidden" />
      </div>

      <div className="mx-auto grid min-h-svh max-w-7xl grid-cols-1 items-center gap-14 px-5 pt-28 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-24">
        <motion.div className="lg:col-span-7" style={parallax ? { y: textY, opacity: fade } : undefined}>
          <p
            className="hero-rise inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.06] py-2 ps-3 pe-4 text-xs font-medium text-lilac/85 sm:text-sm lg:backdrop-blur-sm"
            style={startAt(INTRO)}
          >
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping-soft rounded-full bg-gold" />
              <span className="relative size-2 rounded-full bg-gold" />
            </span>
            {t('eyebrow')}
          </p>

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

          <p
            className="hero-rise mt-6 max-w-xl text-base leading-relaxed text-lilac/75 sm:text-lg"
            style={startAt(INTRO + 0.45)}
          >
            {t('lead')}
          </p>

          <div className="hero-rise mt-8" style={startAt(INTRO + 0.6)}>
            <PasteLink />
          </div>

          <div className="hero-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-4" style={startAt(INTRO + 0.8)}>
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
          </div>
        </motion.div>

        {/* Photo collage */}
        <div className="relative mx-auto aspect-[4/5] w-full max-w-md lg:col-span-5 lg:max-w-none">
          <motion.div className="absolute inset-x-[6%] top-0 bottom-[12%]" style={parallax ? { y: backY } : undefined}>
            <div
              className="hero-photo relative size-full overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] ring-1 ring-white/10"
              style={startAt(INTRO + 0.1)}
            >
              <div className="hero-zoom absolute inset-0" style={startAt(INTRO + 0.1)}>
                <Image
                  src="/images/packaging.jpg"
                  alt=""
                  fill
                  preload
                  sizes="(min-width: 1024px) 36vw, 90vw"
                  className="object-cover object-[50%_40%]"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-plum-950/50 via-transparent to-transparent" />
            </div>
          </motion.div>

          <motion.div className="absolute start-[-4%] bottom-0 w-[52%]" style={parallax ? { y: frontY } : undefined}>
            <div
              className="hero-card relative aspect-[4/5] overflow-hidden rounded-[1.5rem] border-4 border-plum-950 shadow-2xl"
              style={startAt(INTRO + 0.5)}
            >
              <Image
                src="/images/clothing-tote.jpg"
                alt=""
                fill
                sizes="(min-width: 1024px) 20vw, 45vw"
                className="object-cover object-[70%_60%]"
              />
            </div>
          </motion.div>

          {/* "Wrapped by Opick" badge. It only spins on large screens: turning it over the photo was most of the
              graphics work on phones */}
          <motion.div className="absolute end-[-2%] top-[8%] w-28 sm:w-32" style={parallax ? { y: badgeY } : undefined}>
            <div className="hero-badge relative aspect-square" style={startAt(INTRO + 0.8)}>
              <div className="absolute inset-0 rounded-full bg-gold shadow-[0_20px_40px_-12px_rgb(255_185_1/0.55)]" />
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 text-ink lg:animate-spin-slow"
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
            </div>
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
