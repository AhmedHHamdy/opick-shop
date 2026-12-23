import { cn } from '@/shared/lib/utils';

// Traced from the Opick brand guide. If the designer sends the official SVG,
// replace the <path> and <circle>s below and every use updates.
export const MARK_PATH = 'M2 6.5 L21 4.5 L54 60 A24 24 0 1 0 48.45 34.8';

export function OpickMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="-4 -4 112 108"
      className={cn('h-auto', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path
        d={MARK_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth="10.5"
        strokeLinejoin="round"
        strokeLinecap="butt"
      />
      <circle cx="56" cy="91" r="7.2" fill="currentColor" />
      <circle cx="77.5" cy="91" r="7.2" fill="currentColor" />
    </svg>
  );
}

// Mark + "pick" wordmark. The mark doubles as the "o" of Opick.
// `markClassName` colours the mark (gold by default), `className` the letters.
export function OpickLogo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span dir="ltr" className={cn('inline-flex items-end gap-[0.06em] leading-none font-semibold', className)}>
      <OpickMark className={cn('w-[1.15em] text-gold', markClassName)} />
      <span className="translate-y-[0.08em] text-[1em] tracking-tight">
        p
        <span className="relative inline-block">
          ı
          <span className="absolute start-1/2 top-[0.08em] size-[0.2em] -translate-x-1/2 rounded-full bg-gold" />
        </span>
        ck
      </span>
      <span className="sr-only">Opick</span>
    </span>
  );
}
