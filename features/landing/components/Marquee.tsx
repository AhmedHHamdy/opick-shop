import { getLocale, getTranslations } from 'next-intl/server';
import { Fragment } from 'react';
import { cn } from '@/shared/lib/utils';
import { STORES } from '../constants/stores';
import { OpickMark } from './Logo';

function Band({
  items,
  className,
  itemClassName,
  markClassName,
  reverse = false,
}: {
  items: string[];
  className?: string;
  itemClassName?: string;
  markClassName?: string;
  reverse?: boolean;
}) {
  // Two identical halves: the track slides by exactly one half, then loops seamlessly.
  // The whole band is LTR, not just the track: in an RTL parent the track would hang off
  // the left edge and the -50% slide would push it out of view.
  const half = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <Fragment key={`${item}-${i}`}>
          <span
            className={cn('px-6 font-display text-4xl whitespace-nowrap uppercase sm:px-10 sm:text-6xl', itemClassName)}
          >
            {item}
          </span>
          <OpickMark className={cn('w-8 shrink-0 sm:w-11', markClassName)} />
        </Fragment>
      ))}
    </div>
  );

  return (
    <div dir="ltr" className={cn('overflow-hidden py-4 sm:py-5', className)}>
      <div
        className={cn(
          'flex w-max animate-marquee',
          reverse
            ? '[animation-direction:reverse] rtl:[animation-direction:normal]'
            : 'rtl:[animation-direction:reverse]'
        )}
      >
        {half(false)}
        {half(true)}
      </div>
    </div>
  );
}

export async function Marquee() {
  const t = await getTranslations('Marquee');
  const locale = (await getLocale()) as 'en' | 'ar';
  // Bands are laid out left to right, so Arabic items go in reverse to be read right to left
  const inReadingOrder = (items: string[]) => (locale === 'ar' ? items.toReversed() : items);
  const names = inReadingOrder(STORES.map(store => store.name[locale]));
  const tagline = inReadingOrder(t('tagline').split(' · '));

  return (
    <section
      aria-label={t('tagline')}
      className="relative z-10 -mt-20 overflow-hidden bg-[linear-gradient(to_bottom,transparent_50%,var(--color-lilac)_50%)] py-12 offscreen-pause [contain-intrinsic-height:auto_5rem] sm:-mt-24 sm:py-16"
    >
      <Band
        items={[...tagline, ...tagline, ...tagline]}
        reverse
        className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[3deg] bg-plum text-lilac rtl:-rotate-[3deg]"
        itemClassName="text-lilac/90"
        markClassName="text-gold"
      />
      <Band
        items={names}
        className="relative -mx-[5%] -rotate-[2deg] bg-gold text-ink shadow-[0_12px_24px_-14px_rgb(0_0_0/0.5)] rtl:rotate-[2deg]"
        markClassName="text-plum"
      />
    </section>
  );
}
