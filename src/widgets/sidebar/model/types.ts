import type { LucideIcon } from 'lucide-react';
import type { BlockType } from '@features/editor';

export interface ToolDefinition {
  type: BlockType;
  icon: LucideIcon;
}

export interface SidebarProps {
  onToolClick: (tool: BlockType) => void;
  onMergeTagClick: () => void;
  onAiClick: () => void;
}
