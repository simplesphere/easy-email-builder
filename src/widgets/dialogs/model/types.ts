import type { ActiveDialog, Block, DropTarget } from '@features/editor';

export interface InsertDialogProps {
  dialog: ActiveDialog;
  onInsert: (block: Block, target?: DropTarget) => void;
  onClose: () => void;
}

export interface SimpleDialogProps {
  onClose: () => void;
}

export interface ConfirmDialogProps extends SimpleDialogProps {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export interface PromptDialogProps extends SimpleDialogProps {
  title: string;
  label: string;
  placeholder?: string;
  initialValue?: string;
  inputType?: 'text' | 'color';
  onSubmit: (value: string) => void;
}

export interface DialogHostProps {
  onInsert: (block: Block, target?: DropTarget) => void;
  onApplyTemplate: (templateId: string) => void;
}

export type AiTab = 'generate' | 'rewrite' | 'proofread';

export interface AiDialogProps extends SimpleDialogProps {
  initialTab?: string;
}
