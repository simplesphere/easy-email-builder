import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Braces,
  Italic,
  Link,
  List,
  ListOrdered,
  Palette,
  Sparkles,
  Strikethrough,
  Underline,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { findBlock, useEditor } from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import type { FloatToolbarProps, ToolbarPosition } from '../model/types';

const COMMANDS: ReadonlyArray<{ cmd: string; icon: LucideIcon; key: string }> = [
  { cmd: 'bold', icon: Bold, key: 'bold' },
  { cmd: 'italic', icon: Italic, key: 'italic' },
  { cmd: 'underline', icon: Underline, key: 'underline' },
  { cmd: 'strikeThrough', icon: Strikethrough, key: 'strikethrough' },
];

const ALIGN_COMMANDS: ReadonlyArray<{ cmd: string; icon: LucideIcon; key: string }> = [
  { cmd: 'justifyLeft', icon: AlignLeft, key: 'alignLeft' },
  { cmd: 'justifyCenter', icon: AlignCenter, key: 'alignCenter' },
  { cmd: 'justifyRight', icon: AlignRight, key: 'alignRight' },
];

const LIST_COMMANDS: ReadonlyArray<{ cmd: string; icon: LucideIcon; key: string }> = [
  { cmd: 'insertUnorderedList', icon: List, key: 'bulletList' },
  { cmd: 'insertOrderedList', icon: ListOrdered, key: 'numberedList' },
];

const btnClass =
  'flex h-[30px] w-[30px] items-center justify-center rounded-md text-secondary-foreground hover:bg-muted';

function exec(command: string, value: string | null = null) {
  document.execCommand(command, false, value ?? undefined);
}

/**
 * Formatting toolbar anchored above the selected rich-text block. It relies on
 * `execCommand` because email HTML only needs the basic inline tags it emits.
 */
export function FloatToolbar({
  scrollContainerRef,
  onInsertMergeTag,
  onInsertLink,
  onAi,
}: FloatToolbarProps) {
  const t = useTranslations('toolbar');
  const { state, ui } = useEditor();
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<ToolbarPosition | null>(null);

  const selected = ui.selectedId ? findBlock(state.document.blocks, ui.selectedId) : null;
  const isRichText = selected?.type === 'heading' || selected?.type === 'text';
  const selectedId = isRichText ? selected.id : null;

  const reposition = useCallback(() => {
    const root = scrollContainerRef.current?.parentElement;
    const toolbar = ref.current;
    if (!selectedId || !root || !toolbar) {
      setPosition(null);
      return;
    }
    const blockEl = root.querySelector<HTMLElement>(`[data-block-id="${selectedId}"]`);
    if (!blockEl) {
      setPosition(null);
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const rect = blockEl.getBoundingClientRect();
    setPosition({
      top: rect.top - rootRect.top - toolbar.offsetHeight - 12,
      left: rect.left - rootRect.left,
    });
  }, [selectedId, scrollContainerRef]);

  useLayoutEffect(() => {
    reposition();
  }, [reposition, ui.device, state.document.blocks]);

  useEffect(() => {
    const scroller = scrollContainerRef.current;
    scroller?.addEventListener('scroll', reposition);
    window.addEventListener('resize', reposition);
    return () => {
      scroller?.removeEventListener('scroll', reposition);
      window.removeEventListener('resize', reposition);
    };
  }, [reposition, scrollContainerRef]);

  if (!selectedId) return null;

  const preventBlur = (event: React.MouseEvent) => event.preventDefault();

  return (
    <div
      ref={ref}
      role="toolbar"
      onMouseDown={preventBlur}
      className="absolute z-30 flex items-center gap-0.5 rounded-[10px] border border-border bg-card p-1 shadow-float"
      style={{ top: position?.top ?? -9999, left: position?.left ?? 0 }}
    >
      {selected?.type === 'text' && (
        <>
          <select
            aria-label={t('normal')}
            className="cursor-pointer rounded-md bg-transparent px-2 py-1 text-[13px] text-secondary-foreground outline-none hover:bg-muted"
            defaultValue="p"
            onChange={(event) => exec('formatBlock', event.target.value)}
          >
            <option value="p">{t('normal')}</option>
            <option value="h1">{t('heading1')}</option>
            <option value="h2">{t('heading2')}</option>
            <option value="h3">{t('heading3')}</option>
          </select>
          <Separator />
        </>
      )}
      {COMMANDS.map(({ cmd, icon: Icon, key }) => (
        <button
          key={cmd}
          type="button"
          aria-label={t(key)}
          data-tooltip={t(key)}
          className={btnClass}
          onClick={() => exec(cmd)}
        >
          <Icon size={15} />
        </button>
      ))}
      <Separator />
      {ALIGN_COMMANDS.map(({ cmd, icon: Icon, key }) => (
        <button
          key={cmd}
          type="button"
          aria-label={t(key)}
          data-tooltip={t(key)}
          className={btnClass}
          onClick={() => exec(cmd)}
        >
          <Icon size={15} />
        </button>
      ))}
      <Separator />
      <label className={`${btnClass} relative cursor-pointer`} data-tooltip={t('textColor')}>
        <Palette size={15} />
        <input
          type="color"
          aria-label={t('textColor')}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(event) => exec('foreColor', event.target.value)}
        />
      </label>
      <button
        type="button"
        aria-label={t('link')}
        data-tooltip={t('link')}
        className={btnClass}
        onClick={onInsertLink}
      >
        <Link size={15} />
      </button>
      <button
        type="button"
        aria-label={t('mergeTag')}
        data-tooltip={t('mergeTag')}
        className={btnClass}
        onClick={onInsertMergeTag}
      >
        <Braces size={15} />
      </button>
      <Separator />
      <button
        type="button"
        aria-label={t('ai')}
        data-tooltip={t('ai')}
        className={`${btnClass} text-primary`}
        onClick={onAi}
      >
        <Sparkles size={15} />
      </button>
      <Separator />
      {LIST_COMMANDS.map(({ cmd, icon: Icon, key }) => (
        <button
          key={cmd}
          type="button"
          aria-label={t(key)}
          data-tooltip={t(key)}
          className={btnClass}
          onClick={() => exec(cmd)}
        >
          <Icon size={15} />
        </button>
      ))}
    </div>
  );
}

function Separator() {
  return <div className="mx-0.5 h-5 w-px bg-border" />;
}
