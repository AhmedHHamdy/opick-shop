'use client';

import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

// '12+' counts 0→12 and keeps the '+'; '100%' keeps the '%'
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduceMotion = useReducedMotion();
  const [, prefix = '', number = '0', suffix = ''] = value.match(/^(\D*)(\d+)(.*)$/) ?? [];
  const target = Number(number);
  const [current, setCurrent] = useState(target);

  useEffect(() => {
    if (!inView || reduceMotion || target === 0) return;
    const controls = animate(0, target, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: v => setCurrent(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduceMotion, target]);

  return (
    <span ref={ref} className={className} dir="ltr">
      {prefix}
      {current}
      {suffix}
    </span>
  );
}
