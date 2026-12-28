'use client';

import { ArrowRight, Check, Link2, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { SECTIONS } from '../constants/contact';
import { findStoreByUrl } from '../constants/stores';
import { parseProductLink } from '../lib/product-link';
import { type Store } from '../types';
import { useOrder } from './OrderProvider';
import { EASE_OUT } from './Reveal';

const EXAMPLES = [
  'amazon.sa/dp/B0C7…',
  'ar.shein.com/Satin-Midi-Dress…',
  'sephora.sa/p/rare-beauty-blush…',
  'sa.iherb.com/pr/vitamin-c…',
  'noon.com/saudi-en/airpods-pro…',
];

type Result = { status: 'idle' } | { status: 'invalid' } | { status: 'ok'; link: string; store?: Store };

// Types example links into the empty input, like someone pasting them
function useTypingPlaceholder(active: boolean) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!active) return;
    let example = 0;
    let char = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const full = EXAMPLES[example];
      if (!deleting) {
        char++;
        setText(full.slice(0, char));
        if (char === full.length) {
          deleting = true;
          timer = setTimeout(tick, 1600);
          return;
        }
        timer = setTimeout(tick, 45 + Math.random() * 50);
      } else {
        char = Math.max(0, char - 3);
        setText(full.slice(0, char));
        if (char === 0) {
          deleting = false;
          example = (example + 1) % EXAMPLES.length;
          timer = setTimeout(tick, 400);
          return;
        }
        timer = setTimeout(tick, 22);
      }
    };

    timer = setTimeout(tick, 1400);
    return () => clearTimeout(timer);
  }, [active]);

  return active ? text : '';
}

// Its own component so each typed letter re-renders only this line, and only while it's on screen
function TypingPlaceholder({ fallback }: { fallback: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const typed = useTypingPlaceholder(useInView(ref));

  return (
    <span
      ref={ref}
      aria-hidden
      dir="ltr"
      className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-base whitespace-nowrap text-lilac/50 rtl:justify-end"
    >
      {typed || fallback}
      <span className="ms-0.5 h-5 w-px animate-pulse bg-gold" />
    </span>
  );
}

export function PasteLink() {
  const t = useTranslations('Paste');
  const locale = useLocale() as 'en' | 'ar';
  const { addLink } = useOrder();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [result, setResult] = useState<Result>({ status: 'idle' });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = parseProductLink(value);
    if (!url) {
      setResult({ status: 'invalid' });
      inputRef.current?.focus();
      return;
    }
    setResult({ status: 'ok', link: url.toString(), store: findStoreByUrl(url) });
  }

  function reset() {
    setValue('');
    setResult({ status: 'idle' });
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div className="w-full max-w-xl">
      <AnimatePresence mode="wait" initial={false}>
        {result.status !== 'ok' ? (
          <motion.form
            key="form"
            onSubmit={onSubmit}
            noValidate
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
          >
            <label htmlFor={inputId} className="sr-only">
              {t('label')}
            </label>
            <div
              className={cn(
                'relative flex items-center gap-2 rounded-full border p-1.5 ps-5 transition-[border-color,box-shadow] duration-300',
                'border-white/15 bg-white/[0.07] focus-within:border-gold/70 focus-within:shadow-[0_0_0_6px_rgb(255_185_1/0.12)] lg:backdrop-blur-md',
                result.status === 'invalid' && 'border-error-400'
              )}
            >
              <Link2 className="size-5 shrink-0 text-gold" aria-hidden />
              <div className="relative min-w-0 flex-1">
                <input
                  ref={inputRef}
                  id={inputId}
                  type="text"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  dir="ltr"
                  value={value}
                  onChange={e => {
                    setValue(e.target.value);
                    if (result.status === 'invalid') setResult({ status: 'idle' });
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder={focused ? t('placeholder') : ''}
                  aria-invalid={result.status === 'invalid'}
                  aria-describedby={result.status === 'invalid' ? `${inputId}-error` : undefined}
                  className="h-12 w-full bg-transparent text-base text-lilac outline-none placeholder:text-lilac/45 rtl:text-right"
                />
                {!value && !focused && <TypingPlaceholder fallback={t('placeholder')} />}
              </div>
              <button
                type="submit"
                className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-ink transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-gold-300 sm:px-6"
              >
                {t('submit')}
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                  aria-hidden
                />
              </button>
            </div>
            <AnimatePresence>
              {result.status === 'invalid' && (
                <motion.p
                  id={`${inputId}-error`}
                  role="alert"
                  className="mt-3 ps-5 text-sm text-error-300"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  {t('invalid')}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        ) : (
          <motion.div
            key="result"
            role="status"
            className="rounded-[1.75rem] border border-white/15 bg-white/[0.07] p-5 text-lilac sm:p-6 lg:backdrop-blur-md"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <div className="flex items-start gap-4">
              <span
                className="grid size-12 shrink-0 place-items-center rounded-2xl text-sm font-bold"
                style={
                  result.store
                    ? {
                        background: result.store.bg,
                        color: result.store.fg,
                        boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.08)',
                      }
                    : undefined
                }
              >
                {result.store ? result.store.name.en.slice(0, 1).toUpperCase() : <Check className="size-5 text-gold" />}
              </span>
              <div className="min-w-0">
                <p className="font-semibold">
                  {result.store ? t('detected', { store: result.store.name[locale] }) : t('unknown')}
                </p>
                <p dir="ltr" className="mt-0.5 truncate text-sm text-lilac/55 rtl:text-right">
                  {result.link}
                </p>
                <p className="mt-2 text-sm text-lilac/80">{t('next')}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={`#${SECTIONS.order}`}
                onClick={() => addLink(result.link)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-ink transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-gold-300"
              >
                {t('continue')}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </a>
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-medium transition-colors hover:bg-white/15"
              >
                <RotateCcw className="size-4" aria-hidden />
                {t('reset')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
