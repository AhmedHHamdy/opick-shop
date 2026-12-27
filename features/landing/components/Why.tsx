import { getTranslations } from 'next-intl/server';
import { cn } from '@/shared/lib/utils';
import { CountUp } from './CountUp';
import { MaskedLines, Reveal } from './Reveal';

const ITEMS = [
  { key: 'stores', className: 'lg:col-span-7 bg-gold text-ink', stat: 'text-plum' },
  { key: 'link', className: 'lg:col-span-5 bg-plum-700 text-lilac', stat: 'text-gold' },
  { key: 'price', className: 'lg:col-span-5 bg-lilac text-ink', stat: 'text-plum' },
  { key: 'wrap', className: 'lg:col-span-7 bg-plum-900 text-lilac ring-1 ring-white/10', stat: 'text-lilac-300' },
] as const;

export async function Why() {
  const t = await getTranslations('Why');

  return (
    <section
      className="relative isolate overflow-hidden bg-plum px-5 py-28 text-lilac sm:px-8 sm:py-36"
      aria-labelledby="why-title"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-polka-soft opacity-50" aria-hidden />
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">{t('kicker')}</p>
        </Reveal>
        <h2
          id="why-title"
          className="mt-4 max-w-3xl font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-normal uppercase"
        >
          <MaskedLines lines={[{ text: t('title') }]} />
        </h2>

        <ul className="mt-14 grid gap-4 lg:grid-cols-12">
          {ITEMS.map((item, i) => (
            <Reveal
              as="li"
              key={item.key}
              delay={(i % 2) * 0.1}
              className={cn(
                'group flex min-h-64 flex-col justify-between gap-10 rounded-[2rem] p-8 transition-transform duration-500 hover:-translate-y-1 sm:p-10',
                item.className
              )}
            >
              <CountUp
                value={t(`items.${item.key}.stat`)}
                className={cn('font-display text-[clamp(4.5rem,10vw,8rem)] leading-[0.85] rtl:text-right', item.stat)}
              />
              <div>
                <h3 className="font-display text-3xl leading-none font-normal uppercase">
                  {t(`items.${item.key}.title`)}
                </h3>
                <p className="mt-3 max-w-sm opacity-75">{t(`items.${item.key}.body`)}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
