import { cn } from 'cn';
import * as React from 'react';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex field-sizing-content min-h-28 w-full resize-none rounded-2xl border border-plum/20 bg-lilac/60 px-4 py-3.5 text-base text-ink transition-[border-color,box-shadow] outline-none placeholder:text-ink/65 focus-visible:border-plum/50 focus-visible:ring-4 focus-visible:ring-plum/10 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15',
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
