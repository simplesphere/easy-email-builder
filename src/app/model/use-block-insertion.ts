import { useCallback } from 'react';
import {
  cloneBlock,
  createDivider,
  createFooter,
  createHeading,
  createProduct,
  createQuote,
  createMenu,
  createSocial,
  createText,
  useEditor,
  useEditorActions,
} from '@features/editor';
import type { Block, BlockType, DragPayload, DropTarget } from '@features/editor';
import { textToHtml } from '@shared/lib/html';
import { useTranslations } from '@shared/lib/i18n';

const DIALOG_TOOLS: ReadonlyArray<BlockType> = [
  'container',
  'button',
  'image',
  'video',
  'spacer',
  'html',
];

/**
 * Central place that turns a tool click, a drop, or a saved-block pick into a
 * concrete insertion, opening the configuration dialog when a tool needs one.
 */
export function useBlockInsertion() {
  const tb = useTranslations('blocks');
  const { state, savedBlocks } = useEditor();
  const { insertBlock, moveBlock, openDialog } = useEditorActions();
  const brand = state.document.brandKit;

  const insertTool = useCallback(
    (tool: BlockType, target?: DropTarget) => {
      if (DIALOG_TOOLS.includes(tool)) {
        openDialog({ name: tool as 'container', target });
        return;
      }
      const factories: Partial<Record<BlockType, () => Block>> = {
        heading: () => createHeading(brand, textToHtml(tb('defaultHeading'))),
        text: () => createText(brand, textToHtml(tb('defaultText'))),
        divider: () => createDivider(),
        social: () => createSocial(),
        menu: () =>
          createMenu(brand, [
            tb('defaultMenuHome'),
            tb('defaultMenuAbout'),
            tb('defaultMenuContact'),
          ]),
        product: () => createProduct(brand),
        quote: () => createQuote(brand),
        footer: () => createFooter(brand),
      };
      const make = factories[tool];
      if (make) insertBlock(make(), target);
    },
    [brand, insertBlock, openDialog, tb],
  );

  const handleDrop = useCallback(
    (payload: DragPayload, target: DropTarget) => {
      if (payload.kind === 'tool') {
        insertTool(payload.tool, target);
      } else if (payload.kind === 'block') {
        moveBlock(payload.blockId, target);
      } else {
        const saved = savedBlocks.find((item) => item.id === payload.savedId);
        if (saved) insertBlock(cloneBlock(saved.block), target);
      }
    },
    [insertTool, moveBlock, savedBlocks, insertBlock],
  );

  return { insertTool, handleDrop, insertBlock };
}
