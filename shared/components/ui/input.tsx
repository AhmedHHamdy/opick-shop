import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from 'cn';
import * as React from 'react';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        'h-13 w-full min-w-0 rounded-2xl border border-plum/20 bg-lilac/60 px-4 text-base text-ink transition-[border-color,box-shadow] outline-none placeholder:text-ink/65 focus-visible:border-plum/50 focus-visible:ring-4 focus-visible:ring-plum/10 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15',
        className
      )}
      {...props}
    />
  );
}

export { Input };
