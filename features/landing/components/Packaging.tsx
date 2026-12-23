'use client';

import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { SECTIONS } from '../constants/contact';

const ITEMS = [
  { key: 'tote', src: '/images/clothing-tote.jpg', position: '70% 60%', width: 'lg:w-[30vw]', aspect: 'aspect-[4/5]' },
  { key: 'beauty', src: '/images/beauty-bag.jpg', position: '40% 50%', width: 'lg:w-[40vw]', aspect: 'aspect-[4/3]' },
  {
    key: 'electronics',
    src: '/images/electronics-bag.jpg',
    position: '35% 45%',
    width: 'lg:w-[28vw]',
    aspect: 'aspect-[4/5]',
  },
  { key: 'holder', src: '/images/card-holder.jpg', position: '50% 50%', width: 'lg:w-[32vw]', aspect: 'aspect-square' },
  {
    key: 'platforms',
    src: '/images/platforms-card.jpg',
    position: '60% 50%',
    width: 'lg:w-[40vw]',
    aspect: 'aspect-[4/3]',
  },
  {
    key: 'business',
    src: '/images/business-card.jpg',
    position: '50% 50%',
    width: 'lg:w-[30vw]',
    aspect: 'aspect-[4/5]',
  },
] as const;

// On large screens the section pins and its photos slide sideways as you scroll down.
// On small screens it's a normal swipeable row.
export function Packaging() {
  const t = useTranslations('Packaging');
  const rtl = useLocale() === 'ar';
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const measure = () => setDistance(desktop.matches ? Math.max(0, track.scrollWidth - window.innerWidth) : 0);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    desktop.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      desktop.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.3 });
  const x = useTransform(smooth, [0, 1], [0, rtl ? distance : -distance]);
  const bar = useTransform(smooth, [0, 1], [0, 1]);

  return (
    <section
      id={SECTIONS.packaging}
      ref={sectionRef}
      className="relative bg-lilac"
      style={{ height: distance ? `calc(100vh + ${distance}px)` : undefined }}
      aria-labelledby="packaging-title"
    >
      <div
        className={cn(
          'overflow-hidden py-28 sm:py-36',
          distance > 0 && 'sticky top-0 flex h-screen flex-col justify-center py-0'
        )}
      >
        <motion.div
          ref={trackRef}
          style={{ x: distance ? x : 0 }}
          className={cn(
            'flex w-max items-end gap-5 px-5 sm:gap-8 sm:px-8 lg:px-[6vw]',
            !distance && 'w-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto pb-4'
          )}
        >
          <div className="w-[80vw] shrink-0 snap-start self-center sm:w-[60vw] lg:w-[34vw] lg:pe-[4vw]">
            <p className="text-sm font-semibold tracking-[0.2em] text-plum-500 uppercase">{t('kicker')}</p>
            <h2
              id="packaging-title"
              className="mt-4 font-display text-[clamp(2.8rem,6vw,5.5rem)] leading-[0.92] font-normal text-plum uppercase"
            >
              {t('title')}
            </h2>
            <p className="mt-6 max-w-sm text-lg text-ink/65">{t('lead')}</p>
          </div>

          {ITEMS.map((item, i) => (
            <motion.figure
              key={item.key}
              className={cn('group w-[78vw] shrink-0 snap-start sm:w-[52vw]', item.width)}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px -5% 0px -5%' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: i < 2 ? i * 0.1 : 0 }}
            >
              <div className={cn('relative overflow-hidden rounded-[1.75rem] bg-plum/10', item.aspect)}>
                <Image
                  src={item.src}
                  alt={t(`items.${item.key}.title`)}
                  fill
                  sizes="(min-width: 1024px) 40vw, 80vw"
                  className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                  style={{ objectPosition: item.position }}
                />
              </div>
              <figcaption className="mt-5 flex items-start gap-4">
                <span className="font-display text-2xl leading-none text-gold-600" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="block font-display text-2xl leading-none text-ink uppercase">
                    {t(`items.${item.key}.title`)}
                  </span>
                  <span className="mt-2 block text-sm text-ink/60">{t(`items.${item.key}.body`)}</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>

        {distance > 0 && (
          <div className="mx-[6vw] mt-12 h-px bg-plum/15" aria-hidden>
            <motion.div className="h-full origin-left bg-plum rtl:origin-right" style={{ scaleX: bar }} />
          </div>
        )}
      </div>
    </section>
  );
}
