import type { Block, DropTarget, ParentRef } from './types';

/**
 * Finds a block anywhere in the tree by id.
 */
export function findBlock(blocks: Block[], id: string): Block | null {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.type === 'container') {
      for (const column of block.columns) {
        const found = findBlock(column.blocks, id);
        if (found) return found;
      }
    }
  }
  return null;
}

/**
 * Locates the parent list and index of a block so it can be moved or removed.
 */
export function locateBlock(
  blocks: Block[],
  id: string,
): { parent: ParentRef; index: number } | null {
  const rootIndex = blocks.findIndex((block) => block.id === id);
  if (rootIndex >= 0) return { parent: { kind: 'root' }, index: rootIndex };
  for (const block of blocks) {
    if (block.type !== 'container') continue;
    for (const column of block.columns) {
      const index = column.blocks.findIndex((child) => child.id === id);
      if (index >= 0) {
        return { parent: { kind: 'column', containerId: block.id, columnId: column.id }, index };
      }
      const nested = locateBlock(column.blocks, id);
      if (nested) return nested;
    }
  }
  return null;
}

/**
 * Returns the list a parent ref points at, or null when it no longer exists.
 */
export function getList(blocks: Block[], parent: ParentRef): Block[] | null {
  if (parent.kind === 'root') return blocks;
  const container = findBlock(blocks, parent.containerId);
  if (!container || container.type !== 'container') return null;
  return container.columns.find((column) => column.id === parent.columnId)?.blocks ?? null;
}

function mapList(blocks: Block[], parent: ParentRef, fn: (list: Block[]) => Block[]): Block[] {
  if (parent.kind === 'root') return fn(blocks);
  return blocks.map((block) => {
    if (block.type !== 'container') return block;
    if (block.id === parent.containerId) {
      return {
        ...block,
        columns: block.columns.map((column) =>
          column.id === parent.columnId ? { ...column, blocks: fn(column.blocks) } : column,
        ),
      };
    }
    return {
      ...block,
      columns: block.columns.map((column) => ({
        ...column,
        blocks: mapList(column.blocks, parent, fn),
      })),
    };
  });
}

export function insertBlock(blocks: Block[], block: Block, target: DropTarget): Block[] {
  return mapList(blocks, target.parent, (list) => {
    const index = Math.max(0, Math.min(target.index, list.length));
    return [...list.slice(0, index), block, ...list.slice(index)];
  });
}

export function removeBlock(blocks: Block[], id: string): Block[] {
  return blocks
    .filter((block) => block.id !== id)
    .map((block) =>
      block.type === 'container'
        ? {
            ...block,
            columns: block.columns.map((column) => ({
              ...column,
              blocks: removeBlock(column.blocks, id),
            })),
          }
        : block,
    );
}

export function updateBlock(blocks: Block[], id: string, patch: Partial<Block>): Block[] {
  return blocks.map((block) => {
    if (block.id === id) return { ...block, ...patch } as Block;
    if (block.type === 'container') {
      return {
        ...block,
        columns: block.columns.map((column) => ({
          ...column,
          blocks: updateBlock(column.blocks, id, patch),
        })),
      };
    }
    return block;
  });
}

function containsBlock(block: Block, id: string): boolean {
  if (block.id === id) return true;
  if (block.type !== 'container') return false;
  return block.columns.some((column) => column.blocks.some((child) => containsBlock(child, id)));
}

/**
 * Moves a block to a new position, refusing drops into the block's own subtree.
 */
export function moveBlock(blocks: Block[], id: string, target: DropTarget): Block[] {
  const block = findBlock(blocks, id);
  const location = locateBlock(blocks, id);
  if (!block || !location) return blocks;
  if (target.parent.kind === 'column' && containsBlock(block, target.parent.containerId)) {
    return blocks;
  }
  let index = target.index;
  const sameList = sameParent(location.parent, target.parent);
  if (sameList && location.index < index) index -= 1;
  if (sameList && index === location.index) return blocks;
  const without = removeBlock(blocks, id);
  if (!getList(without, target.parent)) return blocks;
  return insertBlock(without, block, { parent: target.parent, index });
}

export function shiftBlock(blocks: Block[], id: string, direction: -1 | 1): Block[] {
  const location = locateBlock(blocks, id);
  if (!location) return blocks;
  const list = getList(blocks, location.parent);
  if (!list) return blocks;
  const next = location.index + direction;
  if (next < 0 || next >= list.length) return blocks;
  return mapList(blocks, location.parent, (items) => {
    const copy = [...items];
    const [moved] = copy.splice(location.index, 1);
    if (moved) copy.splice(next, 0, moved);
    return copy;
  });
}

export function sameParent(a: ParentRef, b: ParentRef): boolean {
  if (a.kind === 'root' || b.kind === 'root') return a.kind === b.kind;
  return a.containerId === b.containerId && a.columnId === b.columnId;
}

export function countBlocks(blocks: Block[]): number {
  return blocks.reduce((total, block) => {
    if (block.type !== 'container') return total + 1;
    return total + 1 + block.columns.reduce((sum, column) => sum + countBlocks(column.blocks), 0);
  }, 0);
}
