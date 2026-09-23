import type { DragPayload, DropTarget, ParentRef } from '@features/editor';

export interface DndIndicator {
  parent: ParentRef;
  index: number;
}

export interface DndContextValue {
  indicator: DndIndicator | null;
  setIndicator: (indicator: DndIndicator | null) => void;
  draggingId: string | null;
  setDraggingId: (id: string | null) => void;
  onDrop: (payload: DragPayload, target: DropTarget) => void;
}

export interface DndProviderProps {
  children: React.ReactNode;
  onDrop: (payload: DragPayload, target: DropTarget) => void;
}
