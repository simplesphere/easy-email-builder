import { cn } from '@shared/lib/cn';
import type { SegmentedProps } from './types';

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="flex w-full gap-0.5 rounded-lg border border-border bg-muted p-[3px]"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.label}
          data-tooltip={option.label}
          onClick={() => onChange(option.value)}
          className={cn(
            'flex flex-1 items-center justify-center rounded-md px-1 py-[7px] text-xs text-muted-foreground transition-colors hover:text-foreground',
            option.value === value && 'bg-card text-foreground shadow-sm ring-1 ring-border',
          )}
        >
          {option.icon ?? option.label}
        </button>
      ))}
    </div>
  );
}
