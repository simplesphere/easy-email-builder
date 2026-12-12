import { useState } from 'react';
import { Sparkles, SpellCheck } from 'lucide-react';
import {
  collectTextBlocks,
  contextFromDocument,
  generateEmail,
  presetInstruction,
  proofreadEmail,
  rewriteText,
  useAiProvider,
} from '@features/ai';
import type { RewritePreset } from '@features/ai';
import { findBlock, updateBlock, useEditor, useEditorActions } from '@features/editor';
import { specsToBlocks } from '@features/templates';
import { textToHtml } from '@shared/lib/html';
import { useTranslations } from '@shared/lib/i18n';
import { logger } from '@shared/lib/logger';
import { Button, FieldHelp, FieldLabel, Input, Modal, Tabs, Textarea, useToast } from '@shared/ui';
import { cn } from '@shared/lib/cn';
import type { AiDialogProps, AiTab } from '../model/types';

const PRESETS: ReadonlyArray<RewritePreset> = [
  'improve',
  'shorten',
  'expand',
  'friendly',
  'formal',
  'fixGrammar',
];

const TABS: ReadonlyArray<AiTab> = ['generate', 'rewrite', 'proofread'];

export function AiDialog({ onClose, initialTab }: AiDialogProps) {
  const t = useTranslations('ai');
  const tc = useTranslations('common');
  const provider = useAiProvider();
  const { state, ui, dispatch } = useEditor();
  const { select } = useEditorActions();
  const { toast } = useToast();

  const selected = ui.selectedId ? findBlock(state.document.blocks, ui.selectedId) : null;
  const richText = selected?.type === 'heading' || selected?.type === 'text' ? selected : null;

  const requested = TABS.find((value) => value === initialTab);
  const [tab, setTab] = useState<AiTab>(requested ?? (richText ? 'rewrite' : 'generate'));
  const textBlocks = collectTextBlocks(state.document.blocks);
  const [prompt, setPrompt] = useState('');
  const [custom, setCustom] = useState('');
  const [mode, setMode] = useState<'replace' | 'append'>('replace');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (task: () => Promise<string | void>) => {
    if (!provider) return;
    setBusy(true);
    setError(null);
    try {
      const message = await task();
      toast(message ?? t('applied'), <Sparkles size={16} />);
      onClose();
    } catch (err) {
      console.error('ai request failed', err);
      logger.error('ai request failed', err);
      setError(t('failed'));
    } finally {
      setBusy(false);
    }
  };

  const doGenerate = () =>
    run(async () => {
      const result = await generateEmail(provider!, prompt, contextFromDocument(state.document));
      if (!result) throw new Error('unparseable');
      const blocks = specsToBlocks(result.blocks, state.document.brandKit);
      const next = mode === 'replace' ? blocks : [...state.document.blocks, ...blocks];
      dispatch({ type: 'blocks/replaceAll', blocks: next });
      if (result.subject || result.preheader) {
        dispatch({
          type: 'settings/update',
          patch: {
            ...(result.subject ? { subject: result.subject } : {}),
            ...(result.preheader ? { preheader: result.preheader } : {}),
          },
        });
      }
      select(null);
    });

  const doRewrite = (instruction: string) =>
    run(async () => {
      if (!richText) throw new Error('no selection');
      const text = await rewriteText(provider!, {
        html: richText.html,
        blockType: richText.type,
        instruction,
        context: contextFromDocument(state.document),
      });
      if (!text) throw new Error('empty');
      dispatch({ type: 'blocks/update', id: richText.id, patch: { html: textToHtml(text) } });
    });

  const doProofread = () =>
    run(async () => {
      const fixes = await proofreadEmail(provider!, textBlocks);
      if (!fixes) throw new Error('unparseable');
      if (!fixes.length) return t('proofreadClean');
      const blocks = fixes.reduce(
        (tree, fix) => updateBlock(tree, fix.id, { html: fix.html }),
        state.document.blocks,
      );
      dispatch({ type: 'blocks/replaceAll', blocks });
      return t('proofreadDone', { count: fixes.length });
    });

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={busy}>
        {tc('cancel')}
      </Button>
      {tab === 'generate' && (
        <Button
          icon={<Sparkles size={16} />}
          onClick={doGenerate}
          disabled={!provider || busy || !prompt.trim()}
        >
          {busy ? t('generating') : t('generate')}
        </Button>
      )}
      {tab === 'proofread' && (
        <Button
          icon={<SpellCheck size={16} />}
          onClick={doProofread}
          disabled={!provider || busy || !textBlocks.length}
        >
          {busy ? t('generating') : t('proofread')}
        </Button>
      )}
      {tab === 'rewrite' && (
        <Button
          icon={<Sparkles size={16} />}
          onClick={() => doRewrite(custom.trim())}
          disabled={!provider || busy || !richText || !custom.trim()}
        >
          {busy ? t('generating') : t('apply')}
        </Button>
      )}
    </>
  );

  return (
    <Modal open onClose={busy ? () => {} : onClose} title={t('title')} footer={footer}>
      {!provider && (
        <p role="alert" className="mb-3 text-xs text-warning">
          {t('notConfigured')}
        </p>
      )}
      <Tabs<AiTab>
        variant="pill"
        className="mb-4"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'generate', label: t('generateTab') },
          { value: 'rewrite', label: t('rewriteTab') },
          { value: 'proofread', label: t('proofreadTab') },
        ]}
      />
      {tab === 'proofread' && (
        <FieldHelp>
          {textBlocks.length
            ? t('proofreadHelp', { count: textBlocks.length })
            : t('proofreadEmpty')}
        </FieldHelp>
      )}
      {tab === 'generate' && (
        <>
          <FieldLabel htmlFor="ai-prompt">{t('promptLabel')}</FieldLabel>
          <Textarea
            id="ai-prompt"
            autoFocus
            rows={5}
            value={prompt}
            placeholder={t('promptPlaceholder')}
            disabled={busy}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <div className="mt-3 flex gap-2">
            {(['replace', 'append'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
                className={cn(
                  'rounded-lg border border-border px-3 py-1.5 text-xs text-secondary-foreground',
                  mode === value && 'border-primary bg-primary-soft text-primary',
                )}
              >
                {value === 'replace' ? t('replaceCanvas') : t('appendCanvas')}
              </button>
            ))}
          </div>
        </>
      )}
      {tab === 'rewrite' && (
        <>
          <FieldHelp>{richText ? t('rewriteHelp') : t('noSelection')}</FieldHelp>
          <div className="my-3 grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={!provider || busy || !richText}
                onClick={() => doRewrite(presetInstruction(preset))}
                className="rounded-lg border border-border px-3 py-2 text-left text-sm text-secondary-foreground transition-colors hover:border-primary hover:bg-primary-soft disabled:opacity-40"
              >
                {t(preset)}
              </button>
            ))}
          </div>
          <FieldLabel htmlFor="ai-custom">{t('customInstruction')}</FieldLabel>
          <Input
            id="ai-custom"
            value={custom}
            placeholder={t('customPlaceholder')}
            disabled={busy || !richText}
            onChange={(event) => setCustom(event.target.value)}
          />
        </>
      )}
      {error && (
        <p role="alert" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      )}
    </Modal>
  );
}
