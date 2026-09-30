import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface TopbarProps {
  onPreview: () => void;
  onExport: () => void;
  onSendTest: () => void;
  onClear: () => void;
  onHelp: () => void;
  onApplyTemplate: (templateId: string) => void;
}

export interface MenuItemProps {
  icon: LucideIcon;
  label: string;
  hint?: string;
  onClick: () => void;
}

export type CloseThen = (action: () => void) => () => void;

export interface DropdownProps {
  label: string;
  trigger: ReactNode;
  triggerClassName: string;
  align?: 'left' | 'right';
  children: (close: CloseThen) => ReactNode;
}
