import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, ShieldCheck, WandSparkles } from 'lucide-react';
import { useEditor, useEditorActions } from '@features/editor';
import type { Block } from '@features/editor';
import { importEmailHtml, renderEmailBody, renderEmailDocument } from '@features/export';
import { cn } from '@shared/lib/cn';
import { formatHtml } from '@shared/lib/code';
import { useTranslations } from '@shared/lib/i18n';
import { useToast } from '@shared/ui';
import type { CodeMode, PendingSource } from '../model/types';
import { CodeEditor } from './code-editor';

const MODES: ReadonlyArray<CodeMode> = ['body', 'full'];

const actionClass =
  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-code-foreground transition-colors hover:bg-code-line disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * Editable HTML source for the email body. Every block is wrapped in an
 * `eb:block` comment so edits can be mapped back to the block it came from.
 * Applying (or switching back to Design) parses the source, sanitizes it and
 * replaces the canvas in a single undoable step. The full document tab is
 * read only and shows exactly what Export produces.
 */
export function CodeView() {
  const t = useTranslations('code');
  const { state, dispatch } = useEditor();
  const { select } = useEditorActions();
  const { toast } = useToast();
  const hintId = useId();
  const baseline = useMemo(
    () => formatHtml(renderEmailBody(state.document, { markers: true })),
    [state.document],
  );
  const full = useMemo(() => formatHtml(renderEmailDocument(state.document)), [state.document]);
  const [synced, setSynced] = useState(baseline);
  const [draft, setDraft] = useState(baseline);
  const [mode, setMode] = useState<CodeMode>('body');
  const [copied, setCopied] = useState(false);

  if (baseline !== synced) {
    if (draft === synced) setDraft(baseline);
    setSynced(baseline);
  }

  const dirty = draft !== synced;
  const blocksRef = useRef<Block[]>(state.document.blocks);
  const pending = useRef<PendingSource | null>(null);
  useEffect(() => {
    blocksRef.current = state.document.blocks;
    pending.current = dirty ? { draft, baseline: synced } : null;
  });

  const commit = useCallback(
    (source: PendingSource) => {
      pending.current = null;
      const blocks = importEmailHtml(source.draft, source.baseline, blocksRef.current);
      if (!blocks) return null;
      dispatch({ type: 'blocks/replaceAll', blocks });
      toast(t('applied'), <Check size={16} />);
      return blocks;
    },
    [dispatch, t, toast],
  );

  useEffect(() => {
    select(null);
    return () => {
      if (pending.current) commit(pending.current);
    };
  }, [commit, select]);

  const apply = () => {
    const blocks = commit({ draft, baseline: synced });
    if (!blocks) return;
    const next = formatHtml(renderEmailBody({ ...state.document, blocks }, { markers: true }));
    setDraft(next);
    setSynced(next);
  };

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(mode === 'body' ? draft : full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('clipboard write failed', error);
    }
  };

  return (
    <section
      aria-label={t('title')}
      className="flex min-h-0 w-full max-w-[1100px] flex-1 flex-col overflow-hidden rounded-panel border border-code-line bg-code shadow-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-code-line px-3 py-2">
        <div
          role="tablist"
          aria-label={t('title')}
          className="flex gap-0.5 rounded-lg bg-code-line p-[3px]"
        >
          {MODES.map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                'rounded-md px-3 py-1 text-xs font-medium text-code-muted transition-colors hover:text-code-foreground',
                mode === value && 'bg-code text-code-foreground',
              )}
            >
              {value === 'body' ? t('bodyTab') : t('fullTab')}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span
            role="status"
            className={cn(
              'mr-1 text-xs text-code-attr',
              !(dirty && mode === 'body') && 'invisible',
            )}
          >
            {t('unsaved')}
          </span>
          {mode === 'body' && (
            <>
              <button
                type="button"
                className={actionClass}
                onClick={() => setDraft(formatHtml(draft))}
              >
                <WandSparkles size={14} /> {t('format')}
              </button>
              <button
                type="button"
                className={actionClass}
                disabled={!dirty}
                onClick={() => setDraft(synced)}
              >
                <RotateCcw size={14} /> {t('reset')}
              </button>
            </>
          )}
          <button type="button" className={actionClass} onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? t('copied') : t('copy')}
          </button>
          {mode === 'body' && (
            <button
              type="button"
              disabled={!dirty}
              onClick={apply}
              className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-40"
            >
              {t('apply')}
            </button>
          )}
        </div>
      </div>
      {mode === 'body' ? (
        <CodeEditor value={draft} onChange={setDraft} label={t('bodyLabel')} describedBy={hintId} />
      ) : (
        <CodeEditor
          readOnly
          value={full}
          onChange={setDraft}
          label={t('fullLabel')}
          describedBy={hintId}
        />
      )}
      <p
        id={hintId}
        className="flex items-start gap-2 border-t border-code-line px-4 py-2.5 text-xs text-code-muted"
      >
        <ShieldCheck size={14} aria-hidden className="mt-px shrink-0 text-code-string" />
        {mode === 'body' ? t('bodyHint') : t('fullHint')}
      </p>
    </section>
  );
}
