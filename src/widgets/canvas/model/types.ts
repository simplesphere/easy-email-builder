import type { Block, ParentRef, RichTextBlock } from '@features/editor';

export interface BlockListProps {
  blocks: Block[];
  parent: ParentRef;
  emptyLabel?: string;
}

export interface BlockViewProps {
  block: Block;
  parent: ParentRef;
  index: number;
}

export interface BlockContentProps {
  block: Block;
}

export interface RichTextProps {
  block: RichTextBlock;
}

export interface BlockActionsProps {
  blockId: string;
}

export interface TypedBlockProps<T extends Block> {
  block: T;
}

export interface ActionButtonProps {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}
