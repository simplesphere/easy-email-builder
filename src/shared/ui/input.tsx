import { cn } from '@shared/lib/cn';
import type { InputProps, SelectProps, TextareaProps } from './types';

const fieldClasses =
  'w-full rounded-[10px] border border-input bg-card px-3 py-2 text-[13px] text-foreground outline-none transition-colors placeholder:text-subtle-foreground focus:border-ring';

export function Input({ className, ...rest }: InputProps) {
  return <input className={cn(fieldClasses, className)} {...rest} />;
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
