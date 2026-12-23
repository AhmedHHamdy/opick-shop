'use client';

import { Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { SECTIONS } from '../constants/contact';
import { EASE_OUT, MaskedLines, Reveal } from './Reveal';

const KEYS = ['what', 'stores', 'order', 'price', 'where'] as const;

export function Faq() {
  const t = useTranslations('Faq');
  const baseId = useId();
  const [open, setOpen] = useState<string | null>(KEYS[0]);

  return (
    <section id={SECTIONS.faq} className="bg-lilac px-5 py-28 sm:px-8 sm:py-36" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="text-sm font-semibold tracking-[0.2em] text-plum-500 uppercase">{t('kicker')}</p>
            </Reveal>
            <h2
              id="faq-title"
              className="mt-4 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-normal text-ink uppercase"
            >
              <MaskedLines lines={[{ text: t('title') }]} />
            </h2>
          </div>
        </div>

        <ul className="divide-y divide-plum/15 border-y border-plum/15 lg:col-span-7">
          {KEYS.map((key, i) => {
            const isOpen = open === key;
            const panelId = `${baseId}-${key}`;
            return (
              <Reveal as="li" key={key} delay={i * 0.05}>
                <h3 className="text-base font-normal">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : key)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="group flex w-full items-center justify-between gap-6 py-7 text-start"
                  >
                    <span
                      className={cn(
                        'text-xl font-semibold transition-colors sm:text-2xl',
                        isOpen ? 'text-plum' : 'text-ink group-hover:text-plum'
                      )}
                    >
                      {t(`items.${key}.q`)}
                    </span>
                    <span
                      className={cn(
                        'grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-500',
                        isOpen ? 'rotate-45 bg-plum text-gold' : 'bg-plum/8 text-plum group-hover:bg-plum/15'
                      )}
                    >
                      <Plus className="size-5" aria-hidden />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-8 text-lg text-ink/70">{t(`items.${key}.a`)}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
