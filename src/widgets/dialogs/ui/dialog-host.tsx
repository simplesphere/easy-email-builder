import { Bookmark } from 'lucide-react';
import { findBlock, useEditor, useEditorActions } from '@features/editor';
import { createId } from '@shared/lib/id';
import { useTranslations } from '@shared/lib/i18n';
import { useToast } from '@shared/ui';
import type { DialogHostProps } from '../model/types';
import { AiDialog } from './ai-dialog';
import { ConfirmDialog, PromptDialog } from './basic-dialogs';
import {
  ButtonDialog,
  ContainerDialog,
  HtmlDialog,
  ImageDialog,
  SpacerDialog,
  VideoDialog,
} from './insert-dialogs';
import { MergeTagDialog, PreviewDialog, SourceDialog } from './output-dialogs';

/**
 * Renders whichever dialog the UI state asks for. Keeping dialogs here means
 * any widget can open one through `openDialog` without prop drilling.
 */
export function DialogHost({ onInsert, onApplyTemplate }: DialogHostProps) {
  const t = useTranslations('dialogs');
  const tt = useTranslations('toasts');
  const ttb = useTranslations('toolbar');
  const { ui, state, dispatch, setSavedBlocks } = useEditor();
  const { closeDialog, select } = useEditorActions();
  const { toast } = useToast();
  const dialog = ui.dialog;
  if (!dialog) return null;

  const insertProps = { dialog, onInsert, onClose: closeDialog };

  switch (dialog.name) {
    case 'container':
      return <ContainerDialog {...insertProps} />;
    case 'button':
      return <ButtonDialog {...insertProps} />;
    case 'image':
      return <ImageDialog {...insertProps} />;
    case 'video':
      return <VideoDialog {...insertProps} />;
    case 'spacer':
      return <SpacerDialog {...insertProps} />;
    case 'html':
      return <HtmlDialog {...insertProps} />;
    case 'merge':
      return <MergeTagDialog onClose={closeDialog} />;
    case 'ai':
      return <AiDialog onClose={closeDialog} />;
    case 'preview':
      return <PreviewDialog onClose={closeDialog} />;
    case 'source':
      return <SourceDialog onClose={closeDialog} />;
    case 'confirmClear':
      return (
        <ConfirmDialog
          title={t('clearTitle')}
          body={t('clearBody')}
          confirmLabel={t('clearConfirm')}
          onClose={closeDialog}
          onConfirm={() => {
            dispatch({ type: 'blocks/clear' });
            select(null);
            toast(tt('canvasCleared'));
          }}
        />
      );
    case 'confirmTemplate':
      return (
        <ConfirmDialog
          title={t('replaceTitle')}
          body={t('replaceBody')}
          confirmLabel={t('replaceConfirm')}
          onClose={closeDialog}
          onConfirm={() => dialog.payload && onApplyTemplate(dialog.payload)}
        />
      );
    case 'saveBlock':
      return (
        <PromptDialog
          title={t('saveBlockTitle')}
          label={t('saveBlockLabel')}
          placeholder={t('saveBlockPlaceholder')}
          onClose={closeDialog}
          onSubmit={(name) => {
            const block = dialog.payload ? findBlock(state.document.blocks, dialog.payload) : null;
            if (!block) return;
            setSavedBlocks((prev) => [
              ...prev,
              { id: createId('saved'), name, type: block.type, block },
            ]);
            toast(tt('blockSaved', { name }), <Bookmark size={16} />);
          }}
        />
      );
    case 'palette': {
      const index = dialog.index ?? 0;
      return (
        <PromptDialog
          title={t('paletteTitle')}
          label={t('paletteLabel')}
          inputType="color"
          initialValue={state.document.brandKit.palette[index] ?? '#000000'}
          onClose={closeDialog}
          onSubmit={(color) =>
            dispatch({
              type: 'brand/update',
              patch: {
                palette: state.document.brandKit.palette.map((c, i) => (i === index ? color : c)),
              },
            })
          }
        />
      );
    }
    case 'link':
      return (
        <PromptDialog
          title={ttb('link')}
          label={ttb('linkPrompt')}
          placeholder={ttb('linkPlaceholder')}
          inputType="url"
          onClose={closeDialog}
          onSubmit={(url) => document.execCommand('createLink', false, url)}
        />
      );
    default:
      return null;
  }
}
