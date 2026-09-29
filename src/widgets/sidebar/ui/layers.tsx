import { useCallback, useState } from 'react';
import { ChevronDown, ChevronRight, Columns3, Layers as LayersIcon } from 'lucide-react';
import { useEditor, useEditorActions } from '@features/editor';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { layerPreview } from '../model/layers';
import { TOOLS } from '../model/tools';
import type { LayerRowProps } from '../model/types';

const INDENT = 14;

function revealOnCanvas(id: string) {
  document
    .querySelector(`[data-block-id="${id}"]`)
    ?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
}

function LayerRow({ block, depth, collapsed, onToggle }: LayerRowProps) {
  const t = useTranslations('sidebar');
  const tb = useTranslations('blocks');
  const { ui } = useEditor();
  const { select } = useEditorActions();
  const Icon = TOOLS.find((tool) => tool.type === block.type)?.icon ?? LayersIcon;
  const isContainer = block.type === 'container';
  const open = isContainer && !collapsed.has(block.id);
  const Chevron = open ? ChevronDown : ChevronRight;
  const preview = layerPreview(block);

  return (
    <li>
      <div
        className={cn(
          'group flex items-center rounded-md text-[13px] text-secondary-foreground hover:bg-muted',
          ui.selectedId === block.id && 'bg-primary-soft text-foreground hover:bg-primary-soft',
        )}
        style={{ paddingLeft: depth * INDENT }}
      >
        {isContainer ? (
          <button
            type="button"
            aria-label={open ? t('collapse') : t('expand')}
            aria-expanded={open}
            onClick={() => onToggle(block.id)}
            className="flex h-7 w-5 shrink-0 items-center justify-center text-subtle-foreground hover:text-foreground"
          >
            <Chevron size={13} />
          </button>
        ) : (
          <span className="w-5 shrink-0" />
        )}
        <button
          type="button"
          onClick={() => {
            select(block.id);
            revealOnCanvas(block.id);
          }}
          className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-2 text-left"
        >
          <Icon
            size={14}
            className={cn(
              'shrink-0 text-muted-foreground',
              ui.selectedId === block.id && 'text-primary',
            )}
          />
          <span className="shrink-0 font-medium">{tb(block.type)}</span>
          {preview && <span className="truncate text-xs text-subtle-foreground">{preview}</span>}
        </button>
      </div>
      {open && (
        <ul className="m-0 list-none p-0">
          {block.columns.map((column, index) => (
            <li key={column.id}>
              <div
                className="flex items-center gap-2 py-1.5 text-xs text-muted-foreground"
                style={{ paddingLeft: (depth + 1) * INDENT + 20 }}
              >
                <Columns3 size={12} className="shrink-0" />
                {t('column', { index: index + 1 })}
              </div>
              <ul className="m-0 list-none p-0">
                {column.blocks.map((child) => (
                  <LayerRow
                    key={child.id}
                    block={child}
                    depth={depth + 2}
                    collapsed={collapsed}
                    onToggle={onToggle}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Document outline mirroring the block tree. Clicking a row selects the block
 * and scrolls it into view; containers expand to show their columns.
 */
export function Layers() {
  const t = useTranslations('sidebar');
  const { state } = useEditor();
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = useCallback(
    (id: string) =>
      setCollapsed((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );

  if (state.document.blocks.length === 0) {
    return <p className="py-2 text-xs text-subtle-foreground">{t('layersEmpty')}</p>;
  }

  return (
    <ul className="-mx-2 my-0 list-none p-0" aria-label={t('layers')}>
      {state.document.blocks.map((block) => (
        <LayerRow key={block.id} block={block} depth={0} collapsed={collapsed} onToggle={toggle} />
      ))}
    </ul>
  );
}
