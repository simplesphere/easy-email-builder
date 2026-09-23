import { useEffect } from 'react';
import { AiProviderProvider } from '@features/ai';
import { EditorProvider } from '@features/editor';
import { I18nProvider } from '@shared/lib/i18n';
import { logger } from '@shared/lib/logger';
import { ToastProvider } from '@shared/ui';
import type { EmailBuilderProps } from '../model/types';
import { EditorShell } from './editor-shell';

/**
 * Public entry component. Wires providers around the editor shell so host
 * apps drop in a single component and configure it through props.
 */
export function EmailBuilder({
  initialDocument,
  storageKey,
  onChange,
  messages,
  locale,
  logSink,
  ai,
  ...shellProps
}: EmailBuilderProps) {
  useEffect(() => {
    logger.setSink(logSink ?? null);
    return () => logger.setSink(null);
  }, [logSink]);

  return (
    <I18nProvider locale={locale} messages={messages}>
      <ToastProvider>
        <EditorProvider
          initialDocument={initialDocument}
          storageKey={storageKey}
          onChange={onChange}
        >
          <AiProviderProvider provider={ai}>
            <EditorShell {...shellProps} />
          </AiProviderProvider>
        </EditorProvider>
      </ToastProvider>
    </I18nProvider>
  );
}
