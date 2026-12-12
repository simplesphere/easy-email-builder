import { createEmptyDocument, DEFAULT_BRAND_KIT } from '../model/defaults';
import { createContainer, createHeading, createText } from '../model/factories';
import { createInitialState, editorReducer } from '../model/reducer';
import { findBlock, locateBlock } from '../model/tree';
import type { ContainerBlock, EditorState } from '../model/types';

function seed(): EditorState {
  const heading = createHeading(DEFAULT_BRAND_KIT, 'Hello');
  const text = createText(DEFAULT_BRAND_KIT, 'World');
  return createInitialState(createEmptyDocument({ blocks: [heading, text] }));
}

describe('editorReducer', () => {
  it('inserts a block at the requested index', () => {
    const state = seed();
    const block = createText(DEFAULT_BRAND_KIT, 'New');
    const next = editorReducer(state, {
      type: 'blocks/insert',
      block,
      target: { parent: { kind: 'root' }, index: 1 },
    });
    expect(next.document.blocks.map((b) => b.id)[1]).toBe(block.id);
    expect(next.history.past).toHaveLength(1);
  });

  it('updates a block and records history', () => {
    const state = seed();
    const id = state.document.blocks[0]!.id;
    const next = editorReducer(state, { type: 'blocks/update', id, patch: { html: 'Changed' } });
    expect(findBlock(next.document.blocks, id)).toMatchObject({ html: 'Changed' });
    expect(next.history.past).toHaveLength(1);
  });

  it('coalesces consecutive edits of the same field into one undo step', () => {
    let state = seed();
    for (const subject of ['H', 'He', 'Hey']) {
      state = editorReducer(state, { type: 'settings/update', patch: { subject } });
    }
    expect(state.history.past).toHaveLength(1);
    state = editorReducer(state, { type: 'settings/update', patch: { preheader: 'x' } });
    expect(state.history.past).toHaveLength(2);
    state = editorReducer(state, { type: 'history/undo' });
    state = editorReducer(state, { type: 'history/undo' });
    expect(state.document.settings.subject).toBe('');
  });

  it('starts a new undo step after undo', () => {
    let state = seed();
    state = editorReducer(state, { type: 'document/title', title: 'A' });
    state = editorReducer(state, { type: 'history/undo' });
    state = editorReducer(state, { type: 'document/title', title: 'B' });
    state = editorReducer(state, { type: 'document/title', title: 'BC' });
    expect(state.history.past).toHaveLength(1);
  });

  it('skips history when asked', () => {
    const state = seed();
    const id = state.document.blocks[0]!.id;
    const next = editorReducer(state, {
      type: 'blocks/update',
      id,
      patch: { html: 'Typing' },
      skipHistory: true,
    });
    expect(next.history.past).toHaveLength(0);
  });

  it('undoes and redoes', () => {
    const state = seed();
    const id = state.document.blocks[0]!.id;
    const edited = editorReducer(state, { type: 'blocks/delete', id });
    expect(edited.document.blocks).toHaveLength(1);
    const undone = editorReducer(edited, { type: 'history/undo' });
    expect(undone.document.blocks).toHaveLength(2);
    expect(undone.history.future).toHaveLength(1);
    const redone = editorReducer(undone, { type: 'history/redo' });
    expect(redone.document.blocks).toHaveLength(1);
  });

  it('shifts blocks up and down', () => {
    const state = seed();
    const [first, second] = state.document.blocks;
    const next = editorReducer(state, { type: 'blocks/shift', id: second!.id, direction: -1 });
    expect(next.document.blocks[0]!.id).toBe(second!.id);
    expect(next.document.blocks[1]!.id).toBe(first!.id);
    const same = editorReducer(next, { type: 'blocks/shift', id: second!.id, direction: -1 });
    expect(same).toBe(next);
  });

  it('duplicates with fresh ids right after the original', () => {
    const state = seed();
    const id = state.document.blocks[0]!.id;
    const next = editorReducer(state, { type: 'blocks/duplicate', id });
    expect(next.document.blocks).toHaveLength(3);
    expect(next.document.blocks[1]!.id).not.toBe(id);
    expect(next.document.blocks[1]).toMatchObject({ html: 'Hello' });
  });

  it('moves blocks into columns and back out', () => {
    const container = createContainer([50, 50]);
    const text = createText(DEFAULT_BRAND_KIT, 'Body');
    const state = createInitialState(createEmptyDocument({ blocks: [container, text] }));
    const column = container.columns[0]!;
    const target = {
      parent: { kind: 'column' as const, containerId: container.id, columnId: column.id },
      index: 0,
    };
    const moved = editorReducer(state, { type: 'blocks/move', id: text.id, target });
    expect(moved.document.blocks).toHaveLength(1);
    const location = locateBlock(moved.document.blocks, text.id);
    expect(location?.parent).toEqual(target.parent);
    const out = editorReducer(moved, {
      type: 'blocks/move',
      id: text.id,
      target: { parent: { kind: 'root' }, index: 0 },
    });
    expect(out.document.blocks[0]!.id).toBe(text.id);
  });

  it('records no undo step when a block is dropped where it already is', () => {
    const state = seed();
    const id = state.document.blocks[0]!.id;
    for (const index of [0, 1]) {
      const next = editorReducer(state, {
        type: 'blocks/move',
        id,
        target: { parent: { kind: 'root' }, index },
      });
      expect(next).toBe(state);
    }
  });

  it('refuses to move a container into its own column', () => {
    const container = createContainer([100]);
    const state = createInitialState(createEmptyDocument({ blocks: [container] }));
    const column = (state.document.blocks[0] as ContainerBlock).columns[0]!;
    const next = editorReducer(state, {
      type: 'blocks/move',
      id: container.id,
      target: {
        parent: { kind: 'column', containerId: container.id, columnId: column.id },
        index: 0,
      },
    });
    expect(next).toBe(state);
  });

  it('records a checkpoint without changing the document', () => {
    const state = seed();
    const next = editorReducer(state, { type: 'history/checkpoint' });
    expect(next.document).toBe(state.document);
    expect(next.history.past).toHaveLength(1);
  });

  it('updates settings and brand kit', () => {
    const state = seed();
    const next = editorReducer(state, { type: 'settings/update', patch: { width: 700 } });
    expect(next.document.settings.width).toBe(700);
    const brand = editorReducer(next, { type: 'brand/update', patch: { primaryColor: '#000' } });
    expect(brand.document.brandKit.primaryColor).toBe('#000');
    expect(brand.history.past).toHaveLength(2);
  });
});

describe('createEmptyDocument', () => {
  it('falls back to defaults for malformed data', () => {
    const doc = createEmptyDocument({ blocks: 'oops', title: 42 } as never);
    expect(doc.blocks).toEqual([]);
    expect(doc.title).toBe('Untitled Email');
  });
});
