export interface FloatToolbarProps {
  scrollContainerRef: React.RefObject<HTMLElement | null>;
  onInsertMergeTag: () => void;
  onInsertLink: () => void;
  onAi: () => void;
}

export interface ToolbarPosition {
  top: number;
  left: number;
}
