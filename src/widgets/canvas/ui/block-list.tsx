import { Fragment, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { computeDropIndex, hasPayload, indicatorMatches, readPayload, useDnd } from '@features/dnd';
import { cn } from '@shared/lib/cn';
import type { BlockListProps } from '../model/types';
import { BlockView } from './block-view';

function DropIndicator() {
  return <div className="pointer-events-none my-0.5 h-[3px] rounded-sm bg-primary" />;
}

/**
 * Renders a list of blocks for the root canvas or a column and handles drops
 * into it. Column lists stop propagation so the root never double-handles.
 */
export function BlockList({ blocks, parent, emptyLabel }: BlockListProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { indicator, setIndicator, onDrop } = useDnd();
  const [over, setOver] = useState(false);
  const isColumn = parent.kind === 'column';

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasPayload(event) || !ref.current) return;
    event.preventDefault();
    event.stopPropagation();
    setOver(true);
    const index = computeDropIndex(ref.current, event.clientY);
    if (!indicatorMatches(indicator, parent, index)) setIndicator({ parent, index });
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (ref.current?.contains(event.relatedTarget as Node)) return;
    setOver(false);
    if (indicator && indicatorMatches(indicator, parent, indicator.index)) setIndicator(null);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    const payload = readPayload(event);
    if (!payload || !ref.current) return;
    event.preventDefault();
    event.stopPropagation();
    const index = computeDropIndex(ref.current, event.clientY);
    setOver(false);
    setIndicator(null);
    onDrop(payload, { parent, index });
  };

  const showIndicatorAt = (index: number) => indicatorMatches(indicator, parent, index);

  return (
    <div
      ref={ref}
      data-drop-parent={parent.kind}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        isColumn && 'min-h-[60px] rounded-md border border-dashed transition-colors',
        isColumn && blocks.length > 0 && 'border-transparent hover:border-border-strong',
        isColumn &&
          blocks.length === 0 &&
          'flex min-h-20 items-center justify-center border-border-strong bg-subtle p-2',
        isColumn && over && 'border-primary bg-primary-soft',
      )}
    >
      {blocks.map((block, index) => (
        <Fragment key={block.id}>
          {showIndicatorAt(index) && <DropIndicator />}
          <BlockView block={block} parent={parent} index={index} />
        </Fragment>
      ))}
      {showIndicatorAt(blocks.length) && <DropIndicator />}
      {isColumn && blocks.length === 0 && !showIndicatorAt(0) && (
        <span className="text-xs text-subtle-foreground">{emptyLabel}</span>
      )}
    </div>
  );
}
