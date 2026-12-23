'use client';

import { ArrowRight, Check, Link2, MessageCircle, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { whatsappUrl } from '../constants/contact';
import { findStoreByUrl } from '../constants/stores';
import { type Store } from '../types';
import { EASE_OUT } from './Reveal';

const EXAMPLES = [
  'amazon.sa/dp/B0C7…',
  'ar.shein.com/Satin-Midi-Dress…',
  'sephora.sa/p/rare-beauty-blush…',
  'sa.iherb.com/pr/vitamin-c…',
  'noon.com/saudi-en/airpods-pro…',
];

type Result = { status: 'idle' } | { status: 'invalid' } | { status: 'ok'; link: string; store?: Store };

// Pulls a URL out of whatever was pasted: a bare link, 'amazon.sa/dp/…' without
// https, or a "share" message from a shopping app that has a link inside it.
export function parseProductLink(input: string): URL | null {
  const text = input.trim();
  if (!text) return null;

  const candidate = text.match(/https?:\/\/[^\s]+/i)?.[0] ?? (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(text) ? text : null);
  if (!candidate) return null;

  try {
    const url = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
    return url.hostname.includes('.') ? url : null;
  } catch {
    return null;
  }
}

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

export function PasteLink({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const t = useTranslations('Paste');
  const locale = useLocale() as 'en' | 'ar';
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [result, setResult] = useState<Result>({ status: 'idle' });
  const typed = useTypingPlaceholder(!value && !focused && result.status !== 'ok');

  const dark = tone === 'dark';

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
    <div className={cn('w-full max-w-xl', className)}>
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
                dark
                  ? 'border-white/15 bg-white/[0.07] backdrop-blur-md focus-within:border-gold/70 focus-within:shadow-[0_0_0_6px_rgb(255_185_1/0.12)]'
                  : 'border-plum/15 bg-white shadow-[0_20px_50px_-20px_rgb(55_27_98/0.45)] focus-within:border-plum/50 focus-within:shadow-[0_0_0_6px_rgb(55_27_98/0.1)]',
                result.status === 'invalid' && 'border-error-400'
              )}
            >
              <Link2 className={cn('size-5 shrink-0', dark ? 'text-gold' : 'text-plum')} aria-hidden />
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
                  className={cn(
                    'h-12 w-full bg-transparent text-base outline-none rtl:text-right',
                    dark ? 'text-lilac placeholder:text-lilac/45' : 'text-ink placeholder:text-ink/40'
                  )}
                />
                {!value && !focused && (
                  <span
                    aria-hidden
                    dir="ltr"
                    className={cn(
                      'pointer-events-none absolute inset-0 flex items-center overflow-hidden text-base whitespace-nowrap rtl:justify-end',
                      dark ? 'text-lilac/50' : 'text-ink/45'
                    )}
                  >
                    {typed || t('placeholder')}
                    <span className={cn('ms-0.5 h-5 w-px animate-pulse', dark ? 'bg-gold' : 'bg-plum')} />
                  </span>
                )}
              </div>
              <button
                type="submit"
                className={cn(
                  'group inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-[transform,background-color] duration-300 hover:-translate-y-0.5 sm:px-6',
                  dark ? 'bg-gold text-ink hover:bg-gold-300' : 'bg-plum text-lilac hover:bg-plum-700'
                )}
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
                  className={cn('mt-3 ps-5 text-sm', dark ? 'text-error-300' : 'text-error-700')}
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
            className={cn(
              'rounded-[1.75rem] border p-5 sm:p-6',
              dark
                ? 'border-white/15 bg-white/[0.07] text-lilac backdrop-blur-md'
                : 'border-plum/10 bg-white text-ink shadow-xl'
            )}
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
                {result.store ? (
                  result.store.name.en.slice(0, 1).toUpperCase()
                ) : (
                  <Check className={cn('size-5', dark ? 'text-gold' : 'text-plum')} />
                )}
              </span>
              <div className="min-w-0">
                <p className="font-semibold">
                  {result.store ? t('detected', { store: result.store.name[locale] }) : t('unknown')}
                </p>
                <p
                  dir="ltr"
                  className={cn('mt-0.5 truncate text-sm rtl:text-right', dark ? 'text-lilac/55' : 'text-ink/50')}
                >
                  {result.link}
                </p>
                <p className={cn('mt-2 text-sm', dark ? 'text-lilac/80' : 'text-ink/70')}>{t('next')}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={whatsappUrl(t('message', { link: result.link }))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-[#06301a] transition-transform duration-300 hover:-translate-y-0.5"
              >
                <MessageCircle className="size-4" aria-hidden />
                {t('whatsapp')}
              </a>
              <button
                type="button"
                onClick={reset}
                className={cn(
                  'inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors',
                  dark ? 'bg-white/10 hover:bg-white/15' : 'bg-plum/5 hover:bg-plum/10'
                )}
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
