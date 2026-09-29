import { cn } from '@shared/lib/cn';
import type { InputProps, SelectProps, TextareaProps } from './types';

const fieldClasses =
  'w-full rounded-lg border border-input bg-card px-3 py-2 text-[13px] text-foreground outline-none transition-colors placeholder:text-subtle-foreground hover:border-border-strong focus:border-primary focus:ring-2 focus:ring-primary/15';

/**
 * Text input. A `suffix` (for example a unit like "px") renders inside the
 * field on the right, the way design tools label numeric values.
 */
export function Input({ className, suffix, ...rest }: InputProps) {
  if (!suffix) return <input className={cn(fieldClasses, className)} {...rest} />;
  return (
    <div className="relative">
      <input className={cn(fieldClasses, 'pr-9', className)} {...rest} />
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-subtle-foreground">
        {suffix}
      </span>
    </div>
  );
}

export function Textarea({ className, ...rest }: TextareaProps) {
  return <textarea className={cn(fieldClasses, 'min-h-[80px] resize-y', className)} {...rest} />;
}

export function Select({ options, onValueChange, className, value, ...rest }: SelectProps) {
  return (
    <select
      className={cn(fieldClasses, 'eb-select cursor-pointer', className)}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      {...rest}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
