import {
  Code2,
  Footprints,
  MessageSquareQuote,
  ShoppingBag,
  Columns2,
  Heading,
  Image,
  Menu,
  Minus,
  MousePointerClick,
  MoveVertical,
  Share2,
  Type,
  Video,
} from 'lucide-react';
import type { ToolDefinition, ToolGroup } from './types';

export const TOOLS: ReadonlyArray<ToolDefinition> = [
  { type: 'container', icon: Columns2, group: 'layout' },
  { type: 'spacer', icon: MoveVertical, group: 'layout' },
  { type: 'divider', icon: Minus, group: 'layout' },
  { type: 'heading', icon: Heading, group: 'basic' },
  { type: 'text', icon: Type, group: 'basic' },
  { type: 'button', icon: MousePointerClick, group: 'basic' },
  { type: 'image', icon: Image, group: 'basic' },
  { type: 'video', icon: Video, group: 'basic' },
  { type: 'html', icon: Code2, group: 'basic' },
  { type: 'social', icon: Share2, group: 'components' },
  { type: 'menu', icon: Menu, group: 'components' },
  { type: 'product', icon: ShoppingBag, group: 'components' },
  { type: 'quote', icon: MessageSquareQuote, group: 'components' },
  { type: 'footer', icon: Footprints, group: 'components' },
];

export const TOOL_GROUPS: ReadonlyArray<ToolGroup> = ['layout', 'basic', 'components'];
