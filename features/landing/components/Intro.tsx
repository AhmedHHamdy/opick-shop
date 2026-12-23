import { MARK_PATH } from './Logo';

// Full-screen brand curtain shown for ~1s on load (animations in styles/animations.css)
export function Intro() {
  return (
    <div
      aria-hidden
      className="intro-curtain pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-plum-950"
    >
      <svg viewBox="-4 -4 112 108" className="intro-mark w-24 text-gold sm:w-28">
        <path
          d={MARK_PATH}
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth="10.5"
          strokeLinejoin="round"
        />
        <circle cx="56" cy="91" r="7.2" fill="currentColor" />
        <circle cx="77.5" cy="91" r="7.2" fill="currentColor" />
      </svg>
    </div>
  );
}
