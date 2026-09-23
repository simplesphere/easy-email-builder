import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@shared/lib/cn';
import type { ModalProps } from './types';

export function Modal({ open, onClose, title, size = 'md', children, footer }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-inverse/50"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'max-h-[85vh] w-[540px] max-w-[90vw] overflow-y-auto rounded-[14px] bg-card text-card-foreground shadow-modal',
          size === 'lg' && 'w-[720px]',
        )}
      >
        <div className="flex items-center justify-between px-6 pt-5">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-muted text-muted-foreground hover:bg-border"
          >
            <X size={14} />
          </button>
        </div>
        <div className="px-6 pt-4">{children}</div>
        <div className="flex justify-end gap-2 px-6 py-5">{footer}</div>
      </div>
    </div>
  );
}
