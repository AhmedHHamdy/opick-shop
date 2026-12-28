'use client';

import { ArrowUpRight, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { SECTIONS, whatsappUrl } from '../constants/contact';
import { matchesFilter, STORE_FILTERS, STORES } from '../constants/stores';
import { type Store, type StoreFilter } from '../types';
import { EASE_OUT, MaskedLines, Reveal } from './Reveal';

const WORDMARK: Record<Store['wordmark'], string> = {
  lower: 'font-bold lowercase tracking-tight',
  plain: 'font-bold tracking-tight',
  upper: 'font-bold uppercase tracking-tight',
  spaced: 'font-semibold uppercase tracking-[0.16em] sm:tracking-[0.28em]',
  serif: 'font-serif uppercase tracking-[0.1em] sm:tracking-[0.18em]',
};

function StoreTile({ store }: { store: Store }) {
  const t = useTranslations('Stores');
  const locale = useLocale() as 'en' | 'ar';

  return (
    <a
      href={store.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-[1.75rem] p-5 ring-1 ring-white/10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 focus-visible:ring-4 focus-visible:ring-gold sm:p-6 lg:aspect-[16/11]"
      style={{ background: store.bg, color: store.fg }}
    >
      {/* Sheen that sweeps across on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      <div className="relative flex items-center justify-between gap-3 text-xs font-medium">
        <span className="opacity-70">{t(`categories.${store.category}`)}</span>
        <span
          className="grid size-9 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100 rtl:group-hover:-rotate-45"
          style={{ background: store.accent, color: store.bg }}
        >
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </div>
      <div className="relative">
        <p
          dir="ltr"
          className={cn(
            'text-[clamp(1.1rem,4.4vw,2.15rem)] leading-none sm:text-[clamp(1.4rem,2.6vw,2.15rem)] rtl:text-right',
            WORDMARK[store.wordmark]
          )}
        >
          {store.name.en}
        </p>
        {locale === 'ar' && <p className="mt-2 text-sm opacity-75">{store.name.ar}</p>}
        {/* Hover hint: small tiles have no room for it, and touch screens have no hover */}
        <p
          className="mt-3 hidden text-xs font-medium opacity-0 transition-opacity duration-300 group-hover:opacity-80 group-focus-visible:opacity-80 sm:block"
          aria-hidden
        >
          {t('visit')}
        </p>
        <span className="sr-only">
          {t('visit')} {store.name[locale]} ({t('opensIn')})
        </span>
      </div>
    </a>
  );
}

export function Stores() {
  const t = useTranslations('Stores');
  const [filter, setFilter] = useState<StoreFilter>('all');
  const visible = STORES.filter(store => matchesFilter(store, filter));

  return (
    <section
      id={SECTIONS.stores}
      className="relative isolate overflow-hidden bg-ink-950 px-5 py-28 text-lilac sm:px-8 sm:py-36"
      aria-labelledby="stores-title"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.08] mix-blend-overlay max-lg:hidden"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute start-[calc(33.333%-18.75rem)] -top-[32.75rem] -z-10 size-[77.5rem] bg-glow opacity-60 [--glow:var(--color-plum)]"
        aria-hidden
      />

      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Reveal>
              <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{t('kicker')}</p>
            </Reveal>
            <h2
              id="stores-title"
              className="mt-4 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-normal uppercase"
            >
              <MaskedLines lines={[{ text: t('title') }]} />
            </h2>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-lg text-lg text-lilac/65">{t('lead')}</p>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="min-w-0">
            <div
              role="group"
              aria-label={t('kicker')}
              className="flex max-w-full [scrollbar-width:none] gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/5 p-1"
            >
              {STORE_FILTERS.map(key => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={filter === key}
                  className={cn(
                    'relative h-10 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors',
                    filter === key ? 'text-ink' : 'text-lilac/70 hover:text-lilac'
                  )}
                >
                  {filter === key && (
                    <motion.span
                      layoutId="store-filter"
                      className="absolute inset-0 rounded-full bg-gold"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative">{t(`filters.${key}`)}</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <motion.ul layout className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((store, i) => (
              <motion.li
                key={store.id}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.45, ease: EASE_OUT, delay: Math.min(i, 8) * 0.03 }}
              >
                <StoreTile store={store} />
              </motion.li>
            ))}
            <motion.li key="any" layout className="col-span-full" transition={{ duration: 0.45, ease: EASE_OUT }}>
              <a
                href={whatsappUrl(t('anyMessage'))}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-col gap-5 overflow-hidden rounded-[1.75rem] border border-dashed border-lilac/25 p-5 transition-colors duration-300 hover:border-gold hover:bg-gold/5 sm:flex-row sm:items-center sm:p-6"
              >
                <span className="grid size-9 place-items-center rounded-full bg-lilac/10 text-gold transition-transform duration-500 group-hover:rotate-90">
                  <Plus className="size-4" aria-hidden />
                </span>
                <div className="flex-1">
                  <p className="font-display text-2xl leading-none uppercase sm:text-3xl">{t('anyTitle')}</p>
                  <p className="mt-2 text-sm text-lilac/60">{t('anyBody')}</p>
                </div>
                <span className="inline-flex h-11 w-fit items-center rounded-full bg-gold px-5 text-sm font-semibold text-ink transition-transform duration-300 group-hover:-translate-y-0.5">
                  {t('anyCta')}
                  <span className="sr-only"> ({t('opensIn')})</span>
                </span>
              </a>
            </motion.li>
          </AnimatePresence>
        </motion.ul>
      </div>
    </section>
  );
}
