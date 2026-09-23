import { useEffect } from 'react';
import { useEditor, useEditorActions } from '@features/editor';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  );
}

/**
 * Global undo/redo, delete and escape shortcuts, suppressed while the user is
 * typing so native text editing keeps its own behaviour.
 */
export function useKeyboardShortcuts(rootRef: React.RefObject<HTMLElement | null>) {
  const { ui } = useEditor();
  const { undo, redo, deleteBlock, select } = useEditorActions();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKey = (event: KeyboardEvent) => {
      const typing = isTypingTarget(event.target);
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key.toLowerCase() === 'z' && !typing) {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (event.key === 'Escape') {
        if (ui.dialog) return;
        select(null);
        return;
      }
      if ((event.key === 'Delete' || event.key === 'Backspace') && !typing && ui.selectedId) {
        event.preventDefault();
        deleteBlock(ui.selectedId);
      }
    };
    root.addEventListener('keydown', onKey);
    return () => root.removeEventListener('keydown', onKey);
  }, [rootRef, ui.dialog, ui.selectedId, undo, redo, deleteBlock, select]);
}
