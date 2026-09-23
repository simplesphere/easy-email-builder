import { cn } from '@shared/lib/cn';
import type { FieldProps, SectionProps } from './types';

export function Field({ label, help, children, stacked = false, htmlFor }: FieldProps) {
  return (
    <div
      className={cn(
        'mb-3 flex last:mb-0',
        stacked ? 'flex-col items-stretch gap-1.5' : 'items-center justify-between gap-3',
      )}
    >
      {label && (
        <label htmlFor={htmlFor} className="shrink-0 text-[13px] text-secondary-foreground">
          {label}
        </label>
      )}
      <div className={cn('min-w-0', stacked ? 'w-full' : 'max-w-[60%] flex-1')}>{children}</div>
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
    </div>
  );
}

export function Section({ title, children }: SectionProps) {
  return (
    <section className="mb-6 border-b border-muted pb-5 last:mb-0 last:border-b-0 last:pb-0">
      {title && <h3 className="mb-3.5 text-sm font-semibold text-foreground">{title}</h3>}
      {children}
    </section>
  );
}

export function FieldLabel({ children, htmlFor }: { children: string; htmlFor?: string }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mt-3 mb-1.5 block text-[13px] font-medium text-secondary-foreground first:mt-0"
    >
      {children}
    </label>
  );
}

export function FieldHelp({ children }: { children: string }) {
  return <p className="mt-1 text-xs text-muted-foreground">{children}</p>;
}
