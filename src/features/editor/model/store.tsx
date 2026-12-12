import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { jsonStorage } from '@shared/lib/storage';
import { logger } from '@shared/lib/logger';
import { createEmptyDocument } from './defaults';
import { createInitialState, editorReducer } from './reducer';
import type {
  EditorContextValue,
  EditorProviderProps,
  EmailDocument,
  PersistedState,
  SavedBlock,
  UiState,
} from './types';

const EditorContext = createContext<EditorContextValue | null>(null);

const DEFAULT_STORAGE_KEY = 'email-builder:state';
const SAVE_DEBOUNCE_MS = 600;

const initialUi: UiState = {
  selectedId: null,
  device: 'desktop',
  view: 'design',
  propsTab: 'style',
  settingsTab: 'brand',
  sidebarExpanded: false,
  settingsOpen: true,
  dialog: null,
  saveStatus: 'saved',
};

function loadInitialDocument(
  storageKey: string | null,
  initialDocument?: Partial<EmailDocument>,
): { document: EmailDocument; savedBlocks: SavedBlock[] } {
  const persisted = storageKey ? jsonStorage.read<PersistedState>(storageKey) : null;
  if (persisted?.document && typeof persisted.document === 'object') {
    return {
      document: createEmptyDocument({ ...initialDocument, ...persisted.document }),
      savedBlocks: Array.isArray(persisted.savedBlocks) ? persisted.savedBlocks : [],
    };
  }
  return { document: createEmptyDocument(initialDocument), savedBlocks: [] };
}

/**
 * Owns the document, undo history, transient UI state and the saved-block
 * library. Persists to localStorage (debounced) unless `storageKey` is null.
 * `onChange` is read through a ref so an inline callback that re-renders the
 * host does not retrigger persistence.
 */
export function EditorProvider({
  children,
  initialDocument,
  storageKey = DEFAULT_STORAGE_KEY,
  onChange,
}: EditorProviderProps) {
  const [initial] = useState(() => loadInitialDocument(storageKey, initialDocument));
  const [state, dispatch] = useReducer(editorReducer, initial.document, createInitialState);
  const [ui, setUi] = useState<UiState>(initialUi);
  const [savedBlocks, setSavedBlocks] = useState<SavedBlock[]>(initial.savedBlocks);
  const editableRef = useRef<HTMLElement | null>(null);
  const isFirstRender = useRef(true);
  const onChangeRef = useRef(onChange);
  const pendingSave = useRef<(() => void) | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setUi((prev) => (prev.saveStatus === 'saving' ? prev : { ...prev, saveStatus: 'saving' }));
    const persist = () => {
      if (storageKey) {
        jsonStorage.write(storageKey, {
          document: state.document,
          savedBlocks,
        } satisfies PersistedState);
      }
      onChangeRef.current?.(state.document);
      logger.debug('document persisted');
    };
    pendingSave.current = persist;
    const timer = setTimeout(() => {
      pendingSave.current = null;
      persist();
      setUi((prev) => ({ ...prev, saveStatus: 'saved' }));
    }, SAVE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [state.document, savedBlocks, storageKey]);

  // Flush a debounced save when the tab closes or the editor unmounts.
  useEffect(() => {
    const flush = () => {
      pendingSave.current?.();
      pendingSave.current = null;
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  const value = useMemo<EditorContextValue>(
    () => ({
      state,
      dispatch,
      ui,
      setUi,
      savedBlocks,
      setSavedBlocks,
      editableRef,
      canUndo: state.history.past.length > 0,
      canRedo: state.history.future.length > 0,
    }),
    [state, ui, savedBlocks],
  );

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor(): EditorContextValue {
  const context = useContext(EditorContext);
  if (!context) throw new Error('useEditor must be used inside EditorProvider');
  return context;
}
