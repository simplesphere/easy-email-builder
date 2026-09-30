import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { PopoverProps } from './types';

export function Popover({ open, onClose, anchorRef, side, title, children }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    if (side === 'right') {
      setStyle({ left: rect.right + 12, top: rect.top });
    } else {
      setStyle({ right: window.innerWidth - rect.right, top: rect.bottom + 8 });
    }
  }, [open, side, anchorRef]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (ref.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      onClose();
      anchorRef.current?.focus();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      style={style}
      className="fixed z-[100] max-h-[400px] w-[280px] overflow-y-auto rounded-xl border border-border bg-popover text-popover-foreground shadow-menu"
    >
      <div className="sticky top-0 flex items-center justify-between border-b border-muted bg-popover px-4 py-3 text-[13px] font-semibold">
        {title}
      </div>
      <div className="p-2">{children}</div>
    </div>
  );
}
