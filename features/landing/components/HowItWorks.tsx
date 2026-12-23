import { Link2, MousePointerClick, PackageCheck, Truck } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { cn } from '@/shared/lib/utils';
import { SECTIONS } from '../constants/contact';
import { MaskedLines, Reveal } from './Reveal';

const STEPS = [
  { key: 'pick', icon: MousePointerClick, card: 'bg-plum text-lilac', num: 'text-gold', iconBox: 'bg-gold text-ink' },
  { key: 'paste', icon: Link2, card: 'bg-gold text-ink', num: 'text-plum', iconBox: 'bg-plum text-gold' },
  { key: 'pack', icon: PackageCheck, card: 'bg-ink text-lilac', num: 'text-lilac-300', iconBox: 'bg-lilac text-plum' },
  { key: 'deliver', icon: Truck, card: 'bg-white text-ink', num: 'text-plum', iconBox: 'bg-plum text-lilac' },
] as const;

// Cards stick one after another as you scroll, stacking like a deck
export async function HowItWorks() {
  const t = await getTranslations('How');

  return (
    <section id={SECTIONS.how} className="relative bg-lilac px-5 pb-28 sm:px-8 sm:pb-36" aria-labelledby="how-title">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="text-sm font-semibold tracking-[0.2em] text-plum-500 uppercase">{t('kicker')}</p>
            </Reveal>
            <h2
              id="how-title"
              className="mt-4 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-normal text-ink uppercase"
            >
              <MaskedLines lines={[{ text: t('title') }]} />
            </h2>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md text-lg text-ink/65">{t('lead')}</p>
            </Reveal>
          </div>
        </div>

        <ol className="flex flex-col gap-6 lg:col-span-7">
          {STEPS.map(({ key, icon: Icon, card, num, iconBox }, i) => (
            <li key={key} className="sticky" style={{ top: `calc(7rem + ${i * 1.75}rem)` }}>
              <Reveal>
                <article
                  className={cn(
                    'relative flex min-h-[20rem] flex-col justify-between overflow-hidden rounded-[2rem] p-8 shadow-[0_-12px_40px_-20px_rgb(40_33_52/0.35)] sm:min-h-[22rem] sm:p-10',
                    card
                  )}
                >
                  {key === 'deliver' && <div className="absolute inset-0 bg-polka opacity-[0.12]" aria-hidden />}
                  <div className="relative flex items-start justify-between gap-6">
                    <span className={cn('font-display text-7xl leading-none sm:text-8xl', num)} aria-hidden>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={cn('grid size-14 place-items-center rounded-2xl', iconBox)}>
                      <Icon className="size-6" aria-hidden />
                    </span>
                  </div>
                  <div className="relative mt-10">
                    <h3 className="font-display text-4xl leading-none font-normal uppercase sm:text-5xl">
                      {t(`steps.${key}.title`)}
                    </h3>
                    <p className="mt-4 max-w-md text-base opacity-80 sm:text-lg">{t(`steps.${key}.body`)}</p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
