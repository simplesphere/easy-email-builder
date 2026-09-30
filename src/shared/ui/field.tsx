import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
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
        <label htmlFor={htmlFor} className="shrink-0 text-[13px] text-muted-foreground">
          {label}
        </label>
      )}
      <div className={cn('min-w-0', stacked ? 'w-full' : 'max-w-[60%] flex-1')}>{children}</div>
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
    </div>
  );
}

/**
 * Panel group with an optional collapsible header. Untitled sections are
 * always expanded because there is nothing to click.
 */
export function Section({ title, children, defaultOpen = true }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = open ? Minus : Plus;
  return (
    <section className="border-b border-border px-5 py-4 last:border-b-0">
      {title && (
        <h3 className={cn('text-[13px] font-semibold text-foreground', open && 'mb-3.5')}>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="flex w-full items-center justify-between rounded text-left font-semibold"
          >
            {title}
            <Icon size={14} aria-hidden className="text-muted-foreground" />
          </button>
        </h3>
      )}
      {(open || !title) && children}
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
