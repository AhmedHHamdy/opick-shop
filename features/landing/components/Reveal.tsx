'use client';

import { motion, type Variants } from 'motion/react';
import { type CSSProperties } from 'react';
import { cn } from '@/shared/lib/utils';

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 },
};

// Fades and lifts its children into place the first time they scroll into view
export function Reveal({
  children,
  className,
  delay = 0,
  as = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'li' | 'p' | 'section';
}) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
    >
      {children}
    </Tag>
  );
}

// Each line slides up from behind a mask, like the type on studio sites.
// `animateOnMount` plays on load, in CSS so it never waits for JavaScript (hero); otherwise it plays on scroll.
export function MaskedLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  animateOnMount = false,
}: {
  lines: { text: string; className?: string }[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  animateOnMount?: boolean;
}) {
  // Arabic needs a taller mask: hamzas and dots reach past the line box and would be cut off
  const mask = 'block overflow-hidden pb-[0.06em] rtl:-my-[0.2em] rtl:py-[0.2em]';

  if (animateOnMount) {
    return (
      <span className={cn('block', className)}>
        {lines.map((line, i) => (
          <span key={line.text} className={mask}>
            <span
              className={cn('hero-line block', lineClassName, line.className)}
              style={{ '--in': `${delay + i * 0.09}s` } as CSSProperties}
            >
              {line.text}
            </span>
          </span>
        ))}
      </span>
    );
  }

  return (
    <motion.span
      className={cn('block', className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ staggerChildren: 0.09, delayChildren: delay }}
    >
      {lines.map(line => (
        <span key={line.text} className={mask}>
          <motion.span
            className={cn('block', lineClassName, line.className)}
            variants={{ hidden: { y: '130%' }, visible: { y: '0%' } }}
            transition={{ duration: 1, ease: EASE_OUT }}
          >
            {line.text}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
