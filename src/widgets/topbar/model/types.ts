import type { LucideIcon } from 'lucide-react';

export interface TopbarProps {
  onPreview: () => void;
  onViewSource: () => void;
  onExport: () => void;
  onSendTest: () => void;
  onClear: () => void;
  onHelp: () => void;
  onApplyTemplate: (templateId: string) => void;
}

export interface MenuItemProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}
