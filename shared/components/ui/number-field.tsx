'use client';

import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import { cn } from 'cn';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';

const stepClass =
  'grid h-full w-12 shrink-0 place-items-center text-plum transition-colors outline-none select-none hover:bg-plum/8 focus-visible:bg-plum/12 active:bg-plum/15 data-disabled:pointer-events-none data-disabled:text-ink/30';

type NumberFieldProps = Omit<
  NumberFieldPrimitive.Root.Props,
  'value' | 'defaultValue' | 'onValueChange' | 'onValueCommitted' | 'children'
> & {
  value: number;
  onValueChange: (value: number) => void;
  decrementLabel: string;
  incrementLabel: string;
};

// Number input between − and + buttons. It always reports a number: if the box is left empty,
// the last value comes back.
function NumberField({ value, onValueChange, decrementLabel, incrementLabel, className, ...props }: NumberFieldProps) {
  const [isEmpty, setIsEmpty] = useState(false);

  return (
    <NumberFieldPrimitive.Root
      data-slot="number-field"
      // Latin digits in both languages, like the rest of the site
      locale="en"
      value={isEmpty ? null : value}
      onValueChange={next => {
        setIsEmpty(next === null);
        if (next !== null) onValueChange(next);
      }}
      onValueCommitted={() => setIsEmpty(false)}
      className={cn('w-full', className)}
      {...props}
    >
      <NumberFieldPrimitive.Group className="flex h-13 w-full items-center overflow-hidden rounded-2xl border border-plum/20 bg-lilac/60 transition-[border-color,box-shadow] focus-within:border-plum/50 focus-within:ring-4 focus-within:ring-plum/10 data-disabled:opacity-60">
        <NumberFieldPrimitive.Decrement aria-label={decrementLabel} className={stepClass}>
          <Minus className="size-4" aria-hidden />
        </NumberFieldPrimitive.Decrement>
        <NumberFieldPrimitive.Input className="h-full w-full min-w-0 flex-1 bg-transparent text-center text-base font-semibold text-ink tabular-nums outline-none" />
        <NumberFieldPrimitive.Increment aria-label={incrementLabel} className={stepClass}>
          <Plus className="size-4" aria-hidden />
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  );
}

export { NumberField };
