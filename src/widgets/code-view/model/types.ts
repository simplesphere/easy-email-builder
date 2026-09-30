export type CodeMode = 'body' | 'full';

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  readOnly?: boolean;
  describedBy?: string;
}

export interface CodeLineProps {
  text: string;
}

export interface PendingSource {
  draft: string;
  baseline: string;
}
