import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import { cn } from '@shared/lib/cn';
import type { TooltipState } from './types';

const GAP = 8;
const EDGE = 8;

function place(target: HTMLElement): TooltipState | null {
  const text = target.dataset.tooltip;
  if (!text) return null;
  const rect = target.getBoundingClientRect();
  if (target.dataset.tooltipSide === 'right') {
    return { text, side: 'right', left: rect.right + GAP, top: rect.top + rect.height / 2 };
  }
  const left = Math.min(Math.max(rect.left + rect.width / 2, EDGE), window.innerWidth - EDGE);
  return { text, side: 'bottom', left, top: rect.bottom + GAP };
}

/**
 * Renders the label of whichever `[data-tooltip]` element is hovered or
 * keyboard-focused. Living in one fixed layer means tooltips are never
 * clipped by scrolling panels, and focus support makes icon-only controls
 * self-describing without a mouse. Escape dismisses it.
 */
export function TooltipLayer({ rootRef }: { rootRef: RefObject<HTMLElement | null> }) {
  const [tip, setTip] = useState<TooltipState | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const show = (event: Event) => {
      const target = (event.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tooltip]');
      setTip(target ? place(target) : null);
    };
    const showOnFocus = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches?.(':focus-visible')) show(event);
    };
    const hide = () => setTip(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };
    root.addEventListener('pointerover', show);
    root.addEventListener('pointerleave', hide);
    root.addEventListener('pointerdown', hide);
    root.addEventListener('focusin', showOnFocus);
    root.addEventListener('focusout', hide);
    root.addEventListener('keydown', onKey);
    root.addEventListener('scroll', hide, true);
    root.addEventListener('dragstart', hide);
    return () => {
      root.removeEventListener('pointerover', show);
      root.removeEventListener('pointerleave', hide);
      root.removeEventListener('pointerdown', hide);
      root.removeEventListener('focusin', showOnFocus);
      root.removeEventListener('focusout', hide);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('scroll', hide, true);
      root.removeEventListener('dragstart', hide);
    };
  }, [rootRef]);

  if (!tip) return null;

  return (
    <div
      role="tooltip"
      aria-hidden
      style={{ left: tip.left, top: tip.top }}
      className={cn(
        'pointer-events-none fixed z-[1000] rounded-md bg-inverse px-2 py-1 text-xs font-medium whitespace-nowrap text-inverse-foreground shadow-float',
        tip.side === 'right' ? '-translate-y-1/2' : '-translate-x-1/2',
      )}
    >
      {tip.text}
    </div>
  );
}
