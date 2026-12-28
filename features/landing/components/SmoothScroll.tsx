'use client';

import { ReactLenis } from 'lenis/react';
import { useMediaQuery } from '@/core/hooks/useMediaQuery';

// Smooth, eased page scrolling (the "studio" feel) for mouse and trackpad. Anchor links (#how, #stores…)
// are animated by Lenis too. Phones already scroll smoothly by themselves, so there it would only cost
// battery and frames; their anchor links use CSS smooth scrolling (styles/base.css).
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const enabled = useMediaQuery('(pointer: fine) and (prefers-reduced-motion: no-preference)');

  return (
    <>
      {children}
      {/* Next to the page, not around it: wrapping it later would remount everything */}
      {enabled && <ReactLenis root options={{ lerp: 0.1, anchors: { offset: -16 }, autoRaf: true }} />}
    </>
  );
}
