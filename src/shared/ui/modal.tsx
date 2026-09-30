import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import type { ModalProps } from './types';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

function trapTab(event: KeyboardEvent, dialog: HTMLElement | null) {
  const items = dialog ? Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !dialog?.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !dialog?.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Accessible dialog shell: moves focus into the dialog when it opens, keeps
 * Tab cycling inside it, closes on Escape or backdrop click, and returns
 * focus to the control that opened it.
 */
export function Modal({ open, onClose, title, size = 'md', children, footer }: ModalProps) {
  const tc = useTranslations('common');
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') trapTab(event, dialogRef.current);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    if (!dialogRef.current?.contains(document.activeElement)) dialogRef.current?.focus();
    return () => previous?.focus?.();
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-inverse/50"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn(
          'max-h-[85vh] w-[540px] max-w-[90vw] overflow-y-auto rounded-[14px] bg-card text-card-foreground shadow-modal',
          size === 'lg' && 'w-[720px]',
        )}
      >
        <div className="flex items-center justify-between px-6 pt-5">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            type="button"
            aria-label={tc('close')}
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-muted text-muted-foreground hover:bg-border"
          >
            <X size={14} aria-hidden />
          </button>
        </div>
        <div className="px-6 pt-4">{children}</div>
        <div className="flex justify-end gap-2 px-6 py-5">{footer}</div>
      </div>
    </div>
  );
}
