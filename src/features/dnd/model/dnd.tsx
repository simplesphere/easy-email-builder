import { createContext, useContext, useMemo, useState } from 'react';
import type { DragEvent } from 'react';
import { sameParent } from '@features/editor';
import type { DragPayload, ParentRef } from '@features/editor';
import type { DndContextValue, DndIndicator, DndProviderProps } from './types';

const MIME = 'application/x-email-builder';

const DndContext = createContext<DndContextValue | null>(null);

export function DndProvider({ children, onDrop }: DndProviderProps) {
  const [indicator, setIndicator] = useState<DndIndicator | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const value = useMemo(
    () => ({ indicator, setIndicator, draggingId, setDraggingId, onDrop }),
    [indicator, draggingId, onDrop],
  );
  return <DndContext.Provider value={value}>{children}</DndContext.Provider>;
}

export function useDnd(): DndContextValue {
  const context = useContext(DndContext);
  if (!context) throw new Error('useDnd must be used inside DndProvider');
  return context;
}

export function writePayload(event: DragEvent, payload: DragPayload): void {
  event.dataTransfer.setData(MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = payload.kind === 'block' ? 'move' : 'copy';
}

export function readPayload(event: DragEvent): DragPayload | null {
  try {
    const raw = event.dataTransfer.getData(MIME);
    return raw ? (JSON.parse(raw) as DragPayload) : null;
  } catch (error) {
    console.error('invalid drag payload', error);
    return null;
  }
}

export function hasPayload(event: DragEvent): boolean {
  return Array.from(event.dataTransfer.types).includes(MIME);
}

/**
 * Computes the insertion index for a pointer position among a list's direct
 * child block elements, ignoring the block currently being dragged.
 */
export function computeDropIndex(listEl: HTMLElement, clientY: number): number {
  const children = Array.from(listEl.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement &&
      child.dataset.blockId !== undefined &&
      !child.dataset.dragging,
  );
  let index = children.length;
  for (let i = 0; i < children.length; i += 1) {
    const rect = children[i]!.getBoundingClientRect();
    if (clientY < rect.top + rect.height / 2) {
      index = i;
      break;
    }
  }
  return index;
}

export function indicatorMatches(
  indicator: DndIndicator | null,
  parent: ParentRef,
  index: number,
): boolean {
  return !!indicator && indicator.index === index && sameParent(indicator.parent, parent);
}
