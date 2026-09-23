export interface TopbarProps {
  onPreview: () => void;
  onViewSource: () => void;
  onExport: () => void;
  onSendTest: () => void;
  onClear: () => void;
  onHelp: () => void;
  onApplyTemplate: (templateId: string) => void;
}
