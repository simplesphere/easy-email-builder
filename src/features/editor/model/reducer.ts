import { cloneBlock } from './factories';
import {
  findBlock,
  insertBlock,
  locateBlock,
  moveBlock,
  removeBlock,
  shiftBlock,
  updateBlock,
} from './tree';
import type { EditorAction, EditorState, EmailDocument } from './types';

const HISTORY_LIMIT = 50;

/**
 * Records an undo snapshot. Consecutive edits sharing a `coalesceKey` (the
 * same field of the same target, e.g. typing into the subject input) collapse
 * into one step so undo does not replay every keystroke.
 */
function pushHistory(state: EditorState, next: EmailDocument, coalesceKey?: string): EditorState {
  if (next === state.document) return state;
  if (coalesceKey && coalesceKey === state.history.coalesceKey) {
    return { document: next, history: { ...state.history, future: [] } };
  }
  return {
    document: next,
    history: {
      past: [...state.history.past.slice(-HISTORY_LIMIT + 1), state.document],
      future: [],
      coalesceKey,
    },
  };
}

function withBlocks(
  state: EditorState,
  blocks: EmailDocument['blocks'],
  coalesceKey?: string,
): EditorState {
  if (blocks === state.document.blocks) return state;
  return pushHistory(state, { ...state.document, blocks }, coalesceKey);
}

function patchKey(scope: string, patch: object): string {
  return `${scope}:${Object.keys(patch).sort().join(',')}`;
}

/**
 * Pure document reducer. Every structural or content change records an undo
 * snapshot; settings and brand edits also participate so undo feels global.
 */
export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'document/replace':
      return action.recordHistory
        ? pushHistory(state, action.document)
        : { ...state, document: action.document };
    case 'document/title':
      return pushHistory(state, { ...state.document, title: action.title }, 'title');
    case 'blocks/insert':
      return withBlocks(state, insertBlock(state.document.blocks, action.block, action.target));
    case 'blocks/replaceAll':
      return withBlocks(state, action.blocks);
    case 'blocks/update': {
      const blocks = updateBlock(state.document.blocks, action.id, action.patch);
      if (!action.skipHistory) {
        return withBlocks(state, blocks, patchKey(`block:${action.id}`, action.patch));
      }
      return { ...state, document: { ...state.document, blocks } };
    }
    case 'blocks/move':
      return withBlocks(state, moveBlock(state.document.blocks, action.id, action.target));
    case 'blocks/shift':
      return withBlocks(state, shiftBlock(state.document.blocks, action.id, action.direction));
    case 'blocks/duplicate': {
      const original = findBlock(state.document.blocks, action.id);
      const location = locateBlock(state.document.blocks, action.id);
      if (!original || !location) return state;
      const copy = cloneBlock(original);
      return withBlocks(
        state,
        insertBlock(state.document.blocks, copy, {
          parent: location.parent,
          index: location.index + 1,
        }),
      );
    }
    case 'blocks/delete':
      return withBlocks(state, removeBlock(state.document.blocks, action.id));
    case 'blocks/clear':
      return withBlocks(state, []);
    case 'settings/update':
      return pushHistory(
        state,
        { ...state.document, settings: { ...state.document.settings, ...action.patch } },
        patchKey('settings', action.patch),
      );
    case 'brand/update':
      return pushHistory(
        state,
        { ...state.document, brandKit: { ...state.document.brandKit, ...action.patch } },
        patchKey('brand', action.patch),
      );
    case 'history/checkpoint':
      return {
        ...state,
        history: {
          past: [...state.history.past.slice(-HISTORY_LIMIT + 1), state.document],
          future: [],
        },
      };
    case 'history/undo': {
      const previous = state.history.past.at(-1);
      if (!previous) return state;
      return {
        document: previous,
        history: {
          past: state.history.past.slice(0, -1),
          future: [state.document, ...state.history.future],
        },
      };
    }
    case 'history/redo': {
      const [next, ...rest] = state.history.future;
      if (!next) return state;
      return {
        document: next,
        history: { past: [...state.history.past, state.document], future: rest },
      };
    }
    default:
      return state;
  }
}

export function createInitialState(document: EmailDocument): EditorState {
  return { document, history: { past: [], future: [] } };
}
