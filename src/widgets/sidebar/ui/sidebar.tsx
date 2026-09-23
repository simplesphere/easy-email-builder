import { useCallback, useRef, useState } from 'react';
import { Bookmark, Braces, Sparkles, Trash2 } from 'lucide-react';
import { useEditor, useEditorActions, cloneBlock } from '@features/editor';
import { writePayload } from '@features/dnd';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { Popover, useToast } from '@shared/ui';
import { TOOLS } from '../model/tools';
import type { SidebarProps } from '../model/types';

const toolButtonClass =
  'relative flex h-10 w-10 shrink-0 cursor-grab items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing';

export function Sidebar({ onToolClick, onMergeTagClick, onAiClick }: SidebarProps) {
  const t = useTranslations('sidebar');
  const tp = useTranslations('popovers');
  const tt = useTranslations('toasts');
  const { savedBlocks, setSavedBlocks } = useEditor();
  const { insertBlock } = useEditorActions();
  const { toast } = useToast();
  const savedBtnRef = useRef<HTMLButtonElement>(null);
  const [savedOpen, setSavedOpen] = useState(false);
  const closeSaved = useCallback(() => setSavedOpen(false), []);

  return (
    <>
      <aside className="absolute top-1/2 left-4 z-20 flex max-h-[calc(100%-40px)] -translate-y-1/2 flex-col gap-0.5 overflow-y-auto rounded-panel border border-border bg-card p-2 shadow-panel [scrollbar-width:none]">
        {TOOLS.map(({ type, icon: Icon }) => (
          <button
            key={type}
            type="button"
            draggable
            aria-label={t(type)}
            data-tooltip={t(type)}
            data-tooltip-side="right"
            className={toolButtonClass}
            onClick={() => onToolClick(type)}
            onDragStart={(event) => writePayload(event, { kind: 'tool', tool: type })}
          >
            <Icon size={18} />
          </button>
        ))}
        <div className="mx-2 my-1.5 h-px shrink-0 bg-border" />
        <button
          type="button"
          aria-label={t('ai')}
          data-tooltip={t('ai')}
          data-tooltip-side="right"
          className={cn(toolButtonClass, 'text-primary')}
          onClick={onAiClick}
        >
          <Sparkles size={18} />
        </button>
        <button
          type="button"
          aria-label={t('merge')}
          data-tooltip={t('merge')}
          data-tooltip-side="right"
          className={toolButtonClass}
          onClick={onMergeTagClick}
        >
          <Braces size={18} />
        </button>
        <button
          ref={savedBtnRef}
          type="button"
          aria-label={t('saved')}
          data-tooltip={t('saved')}
          data-tooltip-side="right"
          className={toolButtonClass}
          onClick={() => setSavedOpen((open) => !open)}
        >
          <Bookmark size={18} />
          {savedBlocks.length > 0 && (
            <span className="absolute top-1 right-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-primary px-[3px] text-[9px] font-bold text-primary-foreground">
              {savedBlocks.length}
            </span>
          )}
        </button>
      </aside>
      <Popover
        open={savedOpen}
        onClose={closeSaved}
        anchorRef={savedBtnRef}
        side="right"
        title={
          <>
            {tp('savedTitle')}
            {savedBlocks.length > 0 && (
              <span className="text-[11px] font-normal text-muted-foreground">
                {tp('savedCount', { count: savedBlocks.length })}
              </span>
            )}
          </>
        }
      >
        {savedBlocks.length === 0 ? (
          <div className="px-4 py-8 text-center text-[13px] text-subtle-foreground">
            <Bookmark size={28} className="mx-auto mb-2.5 opacity-40" />
            {tp('savedEmpty')}
          </div>
        ) : (
          savedBlocks.map((saved) => (
            <div
              key={saved.id}
              draggable
              onDragStart={(event) => writePayload(event, { kind: 'saved', savedId: saved.id })}
              onClick={() => {
                insertBlock(cloneBlock(saved.block));
                closeSaved();
              }}
              className="mb-1.5 flex cursor-grab items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 hover:border-primary hover:bg-primary-soft active:cursor-grabbing"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium">{saved.name}</div>
                <div className="text-[11px] text-muted-foreground capitalize">{saved.type}</div>
              </div>
              <button
                type="button"
                aria-label={tt('blockRemoved')}
                onClick={(event) => {
                  event.stopPropagation();
                  setSavedBlocks((prev) => prev.filter((item) => item.id !== saved.id));
                  toast(tt('blockRemoved'), <Trash2 size={16} />);
                }}
                className="shrink-0 rounded p-1 text-subtle-foreground hover:bg-destructive-soft hover:text-destructive"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </Popover>
    </>
  );
}
