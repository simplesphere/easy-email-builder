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
import type { ToolDefinition } from './types';

export const TOOLS: ReadonlyArray<ToolDefinition> = [
  { type: 'container', icon: Columns2 },
  { type: 'heading', icon: Heading },
  { type: 'text', icon: Type },
  { type: 'button', icon: MousePointerClick },
  { type: 'image', icon: Image },
  { type: 'video', icon: Video },
  { type: 'social', icon: Share2 },
  { type: 'menu', icon: Menu },
  { type: 'divider', icon: Minus },
  { type: 'spacer', icon: MoveVertical },
  { type: 'html', icon: Code2 },
  { type: 'product', icon: ShoppingBag },
  { type: 'quote', icon: MessageSquareQuote },
  { type: 'footer', icon: Footprints },
];
