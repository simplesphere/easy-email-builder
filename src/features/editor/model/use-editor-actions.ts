import { useCallback, useMemo } from 'react';
import { useEditor } from './store';
import type { ActiveDialog, Block, Device, DropTarget, PropsTab, RightPanel } from './types';

/**
 * Convenience wrappers around the reducer and UI state so widgets never build
 * raw action objects.
 */
export function useEditorActions() {
  const { dispatch, setUi, state } = useEditor();

  const select = useCallback(
    (id: string | null) =>
      setUi((prev) => ({
        ...prev,
        selectedId: id,
        rightPanel: id ? 'props' : prev.rightPanel === 'props' ? 'none' : prev.rightPanel,
      })),
    [setUi],
  );

  const setRightPanel = useCallback(
    (panel: RightPanel) =>
      setUi((prev) => ({
        ...prev,
        rightPanel: panel,
        selectedId: panel === 'props' ? prev.selectedId : null,
      })),
    [setUi],
  );

  const openDialog = useCallback(
    (dialog: ActiveDialog) => setUi((prev) => ({ ...prev, dialog })),
    [setUi],
  );

  const closeDialog = useCallback(() => setUi((prev) => ({ ...prev, dialog: null })), [setUi]);

  const setDevice = useCallback(
    (device: Device) => setUi((prev) => ({ ...prev, device })),
    [setUi],
  );

  const setPropsTab = useCallback(
    (propsTab: PropsTab) => setUi((prev) => ({ ...prev, propsTab })),
    [setUi],
  );

  const insertBlock = useCallback(
    (block: Block, target?: DropTarget) => {
      dispatch({
        type: 'blocks/insert',
        block,
        target: target ?? { parent: { kind: 'root' }, index: state.document.blocks.length },
      });
      select(block.id);
    },
    [dispatch, select, state.document.blocks.length],
  );

  const updateBlock = useCallback(
    (id: string, patch: Partial<Block>) => dispatch({ type: 'blocks/update', id, patch }),
    [dispatch],
  );

  const deleteBlock = useCallback(
    (id: string) => {
      dispatch({ type: 'blocks/delete', id });
      select(null);
    },
    [dispatch, select],
  );

  return useMemo(
    () => ({
      select,
      setRightPanel,
      openDialog,
      closeDialog,
      setDevice,
      setPropsTab,
      insertBlock,
      updateBlock,
      deleteBlock,
      duplicateBlock: (id: string) => dispatch({ type: 'blocks/duplicate', id }),
      shiftBlock: (id: string, direction: -1 | 1) =>
        dispatch({ type: 'blocks/shift', id, direction }),
      moveBlock: (id: string, target: DropTarget) => dispatch({ type: 'blocks/move', id, target }),
      undo: () => dispatch({ type: 'history/undo' }),
      redo: () => dispatch({ type: 'history/redo' }),
    }),
    [
      select,
      setRightPanel,
      openDialog,
      closeDialog,
      setDevice,
      setPropsTab,
      insertBlock,
      updateBlock,
      deleteBlock,
      dispatch,
    ],
  );
}
