'use client';

import { motion, type MotionValue, useScroll, useTransform } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { OpickMark } from './Logo';

function Word({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const opacity = useTransform(progress, [start, start + 1 / total], [0.14, 1]);
  const isBrand = /opick|أوبيك/i.test(word);

  return (
    <motion.span style={{ opacity }} className={isBrand ? 'text-gold-600' : undefined}>
      {word}{' '}
    </motion.span>
  );
}

// Big statement whose words light up one by one as it scrolls through the viewport
export function Statement() {
  const t = useTranslations('Statement');
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = t('text').split(' ');

  return (
    <section className="relative bg-lilac px-5 pt-24 pb-28 sm:px-8 sm:pt-32 sm:pb-36">
      <div className="mx-auto max-w-6xl">
        <OpickMark className="mb-10 w-14 text-plum" />
        <p ref={ref} className="font-display text-[clamp(2.4rem,6.4vw,5.6rem)] leading-[1.02] text-plum uppercase">
          <span className="sr-only">{t('text')}</span>
          <span aria-hidden>
            {words.map((word, i) => (
              <Word key={`${word}-${i}`} word={word} index={i} total={words.length} progress={scrollYProgress} />
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
