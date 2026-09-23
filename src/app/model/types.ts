import type { AiProvider } from '@features/ai';
import type { EmailDocument } from '@features/editor';
import type { LogSink } from '@shared/lib/logger';
import type { MessageTree } from '@shared/lib/i18n';

export interface EmailBuilderProps {
  initialDocument?: Partial<EmailDocument>;
  storageKey?: string | null;
  onChange?: (document: EmailDocument) => void;
  onExport?: (html: string, document: EmailDocument) => void;
  onSendTest?: (html: string, document: EmailDocument) => void;
  onHelp?: () => void;
  messages?: MessageTree;
  locale?: string;
  logSink?: LogSink;
  className?: string;
  defaultTemplateId?: string | null;
  ai?: AiProvider | null;
}
