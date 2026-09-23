import { useCallback, useEffect, useRef } from 'react';
import { Download, FileText } from 'lucide-react';
import { countBlocks, useEditor, useEditorActions } from '@features/editor';
import { DndProvider } from '@features/dnd';
import { renderEmailDocument } from '@features/export';
import { TEMPLATES, buildTemplateBlocks } from '@features/templates';
import { Canvas } from '@widgets/canvas';
import { DialogHost } from '@widgets/dialogs';
import { FloatToolbar } from '@widgets/float-toolbar';
import { PropsPanel } from '@widgets/props-panel';
import { SettingsPanel } from '@widgets/settings-panel';
import { Sidebar } from '@widgets/sidebar';
import { Topbar } from '@widgets/topbar';
import { cn } from '@shared/lib/cn';
import { downloadTextFile, slugify } from '@shared/lib/download';
import { useTranslations } from '@shared/lib/i18n';
import { logger } from '@shared/lib/logger';
import { useToast } from '@shared/ui';
import type { EmailBuilderProps } from '../model/types';
import { useBlockInsertion } from '../model/use-block-insertion';
import { useKeyboardShortcuts } from '../model/use-keyboard-shortcuts';

export function EditorShell({
  onExport,
  onSendTest,
  onHelp,
  className,
  defaultTemplateId = 'welcome',
}: Pick<
  EmailBuilderProps,
  'onExport' | 'onSendTest' | 'onHelp' | 'className' | 'defaultTemplateId'
>) {
  const t = useTranslations('topbar');
  const tt = useTranslations('toasts');
  const ttpl = useTranslations('templates');
  const { state, ui, dispatch } = useEditor();
  const { select, openDialog, setRightPanel } = useEditorActions();
  const { insertTool, handleDrop, insertBlock } = useBlockInsertion();
  const { toast } = useToast();
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const seeded = useRef(false);

  useKeyboardShortcuts(rootRef);

  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    if (defaultTemplateId && state.document.blocks.length === 0) {
      const blocks = buildTemplateBlocks(defaultTemplateId, state.document.brandKit);
      if (blocks) dispatch({ type: 'document/replace', document: { ...state.document, blocks } });
    }
  }, [defaultTemplateId, dispatch, state.document]);

  const applyTemplate = useCallback(
    (templateId: string) => {
      const blocks = buildTemplateBlocks(templateId, state.document.brandKit);
      const template = TEMPLATES.find((item) => item.id === templateId);
      if (!blocks || !template) return;
      dispatch({ type: 'blocks/replaceAll', blocks });
      select(null);
      toast(tt('templateApplied', { title: ttpl(template.titleKey) }), <FileText size={16} />);
    },
    [dispatch, select, state.document.brandKit, toast, tt, ttpl],
  );

  const requestTemplate = (templateId: string) => {
    if (countBlocks(state.document.blocks) > 0) {
      openDialog({ name: 'confirmTemplate', payload: templateId });
    } else {
      applyTemplate(templateId);
    }
  };

  const exportHtml = () => {
    const html = renderEmailDocument(state.document);
    if (onExport) {
      onExport(html, state.document);
    } else {
      downloadTextFile(html, `${slugify(state.document.title)}.html`);
    }
    logger.info('email exported');
    toast(tt('exported'), <Download size={16} />);
  };

  const sendTest = () => {
    if (onSendTest) onSendTest(renderEmailDocument(state.document), state.document);
    else toast(t('sendTestFallback'));
  };

  const help = () => {
    if (onHelp) onHelp();
    else toast(t('helpFallback'));
  };

  const clearCanvas = () => {
    if (countBlocks(state.document.blocks) > 0) openDialog({ name: 'confirmClear' });
  };

  const panelOpen = ui.rightPanel !== 'none';

  return (
    <DndProvider onDrop={handleDrop}>
      <div
        ref={rootRef}
        tabIndex={-1}
        className={cn(
          'eb-root flex h-full min-h-0 flex-col overflow-hidden outline-none',
          className,
        )}
      >
        <Topbar
          onPreview={() => openDialog({ name: 'preview' })}
          onViewSource={() => openDialog({ name: 'source' })}
          onExport={exportHtml}
          onSendTest={sendTest}
          onClear={clearCanvas}
          onHelp={help}
          onApplyTemplate={requestTemplate}
        />
        <div className="relative flex min-h-0 flex-1">
          <Sidebar
            onToolClick={(tool) => insertTool(tool)}
            onMergeTagClick={() => openDialog({ name: 'merge' })}
            onAiClick={() => openDialog({ name: 'ai' })}
          />
          <div
            ref={scrollRef}
            onClick={() => {
              if (ui.selectedId) select(null);
              else if (ui.rightPanel === 'settings') setRightPanel('none');
            }}
            className={cn(
              'flex flex-1 flex-col items-center overflow-y-auto px-8 pt-8 pb-16 pl-[88px] transition-[padding] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]',
              panelOpen && 'pr-[360px]',
            )}
            style={{ background: state.document.settings.pageBg }}
          >
            <Canvas />
          </div>
          <FloatToolbar
            scrollContainerRef={scrollRef}
            onInsertMergeTag={() => openDialog({ name: 'merge' })}
            onInsertLink={() => openDialog({ name: 'link' })}
            onAi={() => openDialog({ name: 'ai' })}
          />
          <PropsPanel />
          <SettingsPanel />
        </div>
        <DialogHost onInsert={insertBlock} onApplyTemplate={applyTemplate} />
      </div>
    </DndProvider>
  );
}
