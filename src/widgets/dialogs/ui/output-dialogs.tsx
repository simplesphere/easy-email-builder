import { useState } from 'react';
import { Plus } from 'lucide-react';
import { SYSTEM_TAG_KEYS, useEditor } from '@features/editor';
import { renderEmailBody } from '@features/export';
import { insertMergeTagInto } from '@features/merge-tags';
import { useTranslations } from '@shared/lib/i18n';
import { Button, Modal, useToast } from '@shared/ui';
import type { SimpleDialogProps } from '../model/types';

export function PreviewDialog({ onClose }: SimpleDialogProps) {
  const t = useTranslations('dialogs');
  const tc = useTranslations('common');
  const { state } = useEditor();
  const html = renderEmailBody(state.document);
  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={t('preview')}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {tc('close')}
        </Button>
      }
    >
      <div
        className="flex h-[600px] w-full justify-center overflow-auto rounded-lg border border-border p-6"
        style={{ background: state.document.settings.pageBg }}
      >
        <div
          className="h-fit rounded-lg p-6 shadow-sm"
          style={{
            width: state.document.settings.width,
            maxWidth: '100%',
            background: state.document.settings.bgColor,
            fontFamily: state.document.brandKit.bodyFont,
          }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </Modal>
  );
}

export function SourceDialog({ onClose }: SimpleDialogProps) {
  const t = useTranslations('dialogs');
  const tc = useTranslations('common');
  const { state } = useEditor();
  const [copied, setCopied] = useState(false);
  const html = renderEmailBody(state.document);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('clipboard write failed', error);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={t('viewSource')}
      footer={
        <>
          <Button variant="secondary" onClick={copy}>
            {copied ? tc('copied') : tc('copy')}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            {tc('close')}
          </Button>
        </>
      }
    >
      <textarea
        readOnly
        aria-label={t('viewSource')}
        className="h-80 w-full resize-none rounded-lg border border-border-strong bg-subtle p-3 font-mono text-xs outline-none"
        value={html}
      />
    </Modal>
  );
}

export function MergeTagDialog({ onClose }: SimpleDialogProps) {
  const t = useTranslations('dialogs');
  const tc = useTranslations('common');
  const tm = useTranslations('mergeTags');
  const { state, editableRef, dispatch } = useEditor();
  const { toast } = useToast();

  const pick = (key: string) => {
    const target = editableRef.current;
    if (!target || !target.isConnected) {
      toast(t('mergeNoTarget'));
      onClose();
      return;
    }
    const blockEl = target.closest<HTMLElement>('[data-block-id]');
    const html = insertMergeTagInto(target, key);
    if (blockEl?.dataset.blockId) {
      dispatch({ type: 'blocks/update', id: blockEl.dataset.blockId, patch: { html } });
    }
    onClose();
  };

  const renderGroup = (label: string, items: Array<{ key: string; label: string }>) => (
    <>
      <div className="mx-1 mt-3 mb-2 text-[11px] font-semibold tracking-wider text-subtle-foreground uppercase first:mt-0">
        {label}
      </div>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => pick(item.key)}
          className="group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-primary-soft"
        >
          <span>
            <span className="block text-sm text-foreground">{item.label}</span>
            <span className="block font-mono text-xs text-subtle-foreground">{`{{${item.key}}}`}</span>
          </span>
          <Plus size={16} className="text-subtle-foreground group-hover:text-primary" />
        </button>
      ))}
    </>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={t('mergeTitle')}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {tc('close')}
        </Button>
      }
    >
      <p className="mb-2 text-xs text-muted-foreground">{t('mergeHelp')}</p>
      {renderGroup(
        t('subscriberFields'),
        state.document.settings.customFields.filter((field) => field.key && field.label),
      )}
      {renderGroup(
        t('systemTags'),
        SYSTEM_TAG_KEYS.map((key) => ({ key, label: tm(key) })),
      )}
    </Modal>
  );
}
