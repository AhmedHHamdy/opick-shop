'use client';

import { ReactLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';

// Smooth, eased page scrolling (the "studio" feel). Anchor links (#how, #stores…)
// are animated by Lenis too. Turned off for people who prefer reduced motion.
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return children;

  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: { offset: -16 }, autoRaf: true }}>
      {children}
    </ReactLenis>
  );
}
