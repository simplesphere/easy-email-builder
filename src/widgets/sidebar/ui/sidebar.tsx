import { Fragment, useCallback, useRef, useState } from 'react';
import {
  Bookmark,
  Braces,
  GripVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEditor, useEditorActions, cloneBlock } from '@features/editor';
import { writePayload } from '@features/dnd';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { IconButton, Popover, Section, useToast } from '@shared/ui';
import { TOOL_GROUPS, TOOLS } from '../model/tools';
import type { LibraryItemProps, SidebarProps, ToolGroup } from '../model/types';
import { Layers } from './layers';

function LibraryItem({
  icon: Icon,
  label,
  hint,
  onClick,
  draggable = false,
  onDragStart,
  badge = 0,
  compact = false,
  ref,
}: LibraryItemProps) {
  return (
    <button
      ref={ref}
      type="button"
      draggable={draggable}
      aria-label={label}
      data-tooltip={compact ? label : undefined}
      data-tooltip-side="right"
      onClick={onClick}
      onDragStart={onDragStart}
      className={cn(
        'group flex items-center rounded-xl transition-colors active:cursor-grabbing',
        compact
          ? 'relative h-10 w-10 shrink-0 justify-center text-muted-foreground hover:bg-muted hover:text-foreground'
          : 'w-full gap-3 px-2 py-1.5 text-left hover:bg-muted',
      )}
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center',
          !compact &&
            'relative h-9 w-9 rounded-lg border border-border bg-subtle text-muted-foreground transition-colors group-hover:border-primary-muted group-hover:bg-primary-soft group-hover:text-primary',
        )}
      >
        <Icon size={16} />
        {badge > 0 && (
          <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
            {badge}
          </span>
        )}
      </span>
      {!compact && (
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium text-foreground">{label}</span>
          <span className="block truncate text-xs text-muted-foreground">{hint}</span>
        </span>
      )}
      {draggable && !compact && (
        <GripVertical
          size={14}
          className="shrink-0 text-subtle-foreground opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}
    </button>
  );
}

export function Sidebar({ onToolClick, onMergeTagClick, onAiClick }: SidebarProps) {
  const t = useTranslations('sidebar');
  const tp = useTranslations('popovers');
  const tt = useTranslations('toasts');
  const tc = useTranslations('common');
  const { savedBlocks, setSavedBlocks, ui, setUi } = useEditor();
  const { insertBlock } = useEditorActions();
  const { toast } = useToast();
  const savedBtnRef = useRef<HTMLButtonElement>(null);
  const [savedOpen, setSavedOpen] = useState(false);
  const closeSaved = useCallback(() => setSavedOpen(false), []);
  const expanded = ui.sidebarExpanded;
  const compact = !expanded;

  const toolItems = (group: ToolGroup) =>
    TOOLS.filter((tool) => tool.group === group).map(({ type, icon }) => (
      <LibraryItem
        key={type}
        icon={icon}
        label={t(type)}
        hint={t(`hints.${type}`)}
        compact={compact}
        draggable
        onClick={() => onToolClick(type)}
        onDragStart={(event) => writePayload(event, { kind: 'tool', tool: type })}
      />
    ));

  const extraItems = (
    <>
      <LibraryItem
        icon={Sparkles}
        label={t('ai')}
        hint={t('hints.ai')}
        compact={compact}
        onClick={onAiClick}
      />
      <LibraryItem
        icon={Braces}
        label={t('merge')}
        hint={t('hints.merge')}
        compact={compact}
        onClick={onMergeTagClick}
      />
      <LibraryItem
        ref={savedBtnRef}
        icon={Bookmark}
        label={t('saved')}
        hint={t('hints.saved')}
        badge={savedBlocks.length}
        compact={compact}
        onClick={() => setSavedOpen((open) => !open)}
      />
    </>
  );

  return (
    <>
      <aside
        aria-label={t('library')}
        className={cn(
          'absolute left-4 z-20 flex flex-col overflow-y-auto rounded-panel border border-border bg-card shadow-panel [scrollbar-width:none]',
          expanded
            ? 'top-4 bottom-4 w-[272px]'
            : 'top-1/2 max-h-[calc(100%-32px)] -translate-y-1/2 items-center p-2',
        )}
      >
        <div
          className={cn(
            'flex w-full shrink-0 items-center',
            expanded
              ? 'sticky top-0 z-[1] justify-between border-b border-border bg-card px-5 py-2.5'
              : 'justify-center pb-1',
          )}
        >
          {expanded && <span className="text-[13px] font-semibold">{t('library')}</span>}
          <IconButton
            size="sm"
            tooltipSide="right"
            label={expanded ? t('collapseSidebar') : t('expandSidebar')}
            aria-expanded={expanded}
            className={cn(!expanded && 'h-10 w-10 rounded-xl')}
            onClick={() => setUi((prev) => ({ ...prev, sidebarExpanded: !prev.sidebarExpanded }))}
          >
            {expanded ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
          </IconButton>
        </div>
        {expanded ? (
          <>
            <Section title={t('layers')}>
              <Layers />
            </Section>
            {TOOL_GROUPS.map((group) => (
              <Section key={group} title={t(`groups.${group}`)}>
                <div className="-mx-2 flex flex-col gap-0.5">{toolItems(group)}</div>
              </Section>
            ))}
            <Section title={t('groups.tools')}>
              <div className="-mx-2 flex flex-col gap-0.5">{extraItems}</div>
            </Section>
          </>
        ) : (
          <div className="flex flex-col items-center gap-0.5">
            {TOOL_GROUPS.map((group) => (
              <Fragment key={group}>
                <div className="mx-2 my-1.5 h-px w-6 shrink-0 bg-border" />
                {toolItems(group)}
              </Fragment>
            ))}
            <div className="mx-2 my-1.5 h-px w-6 shrink-0 bg-border" />
            {extraItems}
          </div>
        )}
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
              className="mb-1.5 flex items-center justify-between rounded-lg border border-border bg-card hover:border-primary hover:bg-primary-soft"
            >
              <button
                type="button"
                draggable
                onDragStart={(event) => writePayload(event, { kind: 'saved', savedId: saved.id })}
                onClick={() => {
                  insertBlock(cloneBlock(saved.block));
                  closeSaved();
                }}
                className="min-w-0 flex-1 cursor-grab rounded-lg px-3 py-2.5 text-left active:cursor-grabbing"
              >
                <span className="block text-[13px] font-medium">{saved.name}</span>
                <span className="block text-[11px] text-muted-foreground capitalize">
                  {saved.type}
                </span>
              </button>
              <button
                type="button"
                aria-label={`${tc('remove')} ${saved.name}`}
                onClick={() => {
                  setSavedBlocks((prev) => prev.filter((item) => item.id !== saved.id));
                  toast(tt('blockRemoved'), <Trash2 size={16} />);
                }}
                className="mr-2 shrink-0 rounded p-1 text-subtle-foreground hover:bg-destructive-soft hover:text-destructive"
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
