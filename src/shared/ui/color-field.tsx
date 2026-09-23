import type { ColorFieldProps } from './types';

export function ColorField({ value, onChange, id, ariaLabel }: ColorFieldProps) {
  return (
    <label
      className="relative flex w-full cursor-pointer items-center gap-2 rounded-[10px] border border-input bg-card py-1.5 pr-2.5 pl-3 hover:border-border-strong"
      htmlFor={id}
    >
      <span className="flex-1 font-mono text-xs text-secondary-foreground">{value}</span>
      <span
        className="h-[18px] w-[18px] shrink-0 rounded-full border border-border"
        style={{ background: value }}
      />
      <input
        id={id}
        type="color"
        aria-label={ariaLabel}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
