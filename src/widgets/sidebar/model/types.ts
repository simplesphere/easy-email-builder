import type { LucideIcon } from 'lucide-react';
import type { Block, BlockType } from '@features/editor';

export type ToolGroup = 'layout' | 'basic' | 'components';

export interface ToolDefinition {
  type: BlockType;
  icon: LucideIcon;
  group: ToolGroup;
}

export interface SidebarProps {
  onToolClick: (tool: BlockType) => void;
  onMergeTagClick: () => void;
  onAiClick: () => void;
}

export interface LayerRowProps {
  block: Block;
  depth: number;
  collapsed: ReadonlySet<string>;
  onToggle: (id: string) => void;
}

export interface LibraryItemProps {
  icon: LucideIcon;
  label: string;
  hint: string;
  onClick: () => void;
  draggable?: boolean;
  onDragStart?: (event: React.DragEvent<HTMLButtonElement>) => void;
  badge?: number;
  compact?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}
