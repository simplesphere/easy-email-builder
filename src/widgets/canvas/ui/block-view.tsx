import { Filter, GripVertical } from 'lucide-react';
import { blockWrapperStyle, useEditor, useEditorActions } from '@features/editor';
import { useDnd, writePayload } from '@features/dnd';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import type { BlockViewProps } from '../model/types';
import { BlockActions } from './block-actions';
import { BlockContent } from './block-content';

export function BlockView({ block }: BlockViewProps) {
  const t = useTranslations('canvas');
  const { ui } = useEditor();
  const { select } = useEditorActions();
  const { draggingId, setDraggingId, setIndicator } = useDnd();
  const selected = ui.selectedId === block.id;
  const hiddenNow = block.hideOnMobile && ui.device === 'mobile';

  if (hiddenNow) return null;

  return (
    <div
      data-block-id={block.id}
      data-dragging={draggingId === block.id ? 'true' : undefined}
      draggable
      onDragStart={(event) => {
        event.stopPropagation();
        writePayload(event, { kind: 'block', blockId: block.id });
        setDraggingId(block.id);
      }}
      onDragEnd={() => {
        setDraggingId(null);
        setIndicator(null);
      }}
      onClick={(event) => {
        event.stopPropagation();
        select(block.id);
      }}
      className={cn(
        'group/block relative mb-1 cursor-pointer rounded-md outline-2 outline-transparent transition-[outline-color]',
        'hover:outline-primary-muted',
        selected && 'outline-primary hover:outline-primary',
        draggingId === block.id && 'opacity-40',
        block.customClass,
      )}
      style={blockWrapperStyle(block)}
    >
      <span
        aria-label={t('dragToReorder')}
        data-tooltip={t('dragToReorder')}
        data-tooltip-side="right"
        className={cn(
          'absolute top-1/2 -left-7 z-[5] hidden h-[22px] w-[22px] -translate-y-1/2 cursor-grab items-center justify-center rounded bg-primary text-primary-foreground group-hover/block:flex',
          selected && 'flex',
        )}
      >
        <GripVertical size={12} />
      </span>
      {block.conditions.length > 0 && (
        <span className="absolute -top-2.5 left-2 z-[5] flex items-center gap-1 rounded bg-warning px-1.5 py-0.5 text-[10px] font-semibold text-warning-foreground">
          <Filter size={10} /> {t('conditional')}
        </span>
      )}
      {block.hideOnMobile && selected && (
        <span className="absolute -top-2.5 left-[60px] z-[5] rounded bg-secondary-foreground px-1.5 py-0.5 text-[10px] font-semibold text-inverse-foreground">
          {t('hiddenOnMobile')}
        </span>
      )}
      {selected && <BlockActions blockId={block.id} />}
      <BlockContent block={block} />
    </div>
  );
}
