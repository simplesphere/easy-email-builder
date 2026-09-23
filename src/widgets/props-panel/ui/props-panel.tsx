import { useEffect } from 'react';
import { X } from 'lucide-react';
import { findBlock, useEditor, useEditorActions } from '@features/editor';
import type { Block, PropsTab } from '@features/editor';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { IconButton, Tabs } from '@shared/ui';
import { AdvancedPane } from './advanced-pane';
import { ContentPane } from './content-pane';
import { StylePane } from './style-pane';

const NO_CONTENT_TAB: ReadonlyArray<Block['type']> = ['heading', 'text', 'divider'];

export function PropsPanel() {
  const t = useTranslations('props');
  const tb = useTranslations('blocks');
  const { state, ui } = useEditor();
  const { select, setPropsTab, updateBlock } = useEditorActions();
  const block = ui.selectedId ? findBlock(state.document.blocks, ui.selectedId) : null;
  const open = ui.rightPanel === 'props' && !!block;
  const hasContent = block ? !NO_CONTENT_TAB.includes(block.type) : false;

  const blockId = block?.id ?? null;
  useEffect(() => {
    if (blockId) setPropsTab(hasContent ? 'content' : 'style');
  }, [blockId, hasContent, setPropsTab]);

  const items: Array<{ value: PropsTab; label: string }> = [
    ...(hasContent ? [{ value: 'content' as const, label: t('tabContent') }] : []),
    { value: 'style', label: t('tabStyle') },
    { value: 'advanced', label: t('tabAdvanced') },
  ];

  return (
    <aside
      aria-hidden={!open}
      className={cn(
        'absolute top-6 right-4 bottom-6 z-[15] w-80 overflow-y-auto rounded-panel border border-border bg-card text-card-foreground shadow-panel transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]',
        open ? 'translate-x-0' : 'translate-x-[calc(100%+24px)]',
      )}
    >
      {block && (
        <>
          <div className="sticky top-0 z-[1] flex items-center justify-between rounded-t-panel bg-card px-5 pt-[18px] pb-3.5">
            <h2 className="text-[15px] font-semibold">{tb(block.type)}</h2>
            <IconButton label={t('title')} onClick={() => select(null)}>
              <X size={18} />
            </IconButton>
          </div>
          <div className="sticky top-14 z-[1] bg-card px-5">
            <Tabs<PropsTab> value={ui.propsTab} items={items} onChange={setPropsTab} />
          </div>
          <div className="p-5">
            {ui.propsTab === 'content' && hasContent && (
              <ContentPane block={block} update={(patch) => updateBlock(block.id, patch)} />
            )}
            {ui.propsTab === 'style' && (
              <StylePane block={block} update={(patch) => updateBlock(block.id, patch)} />
            )}
            {ui.propsTab === 'advanced' && (
              <AdvancedPane block={block} update={(patch) => updateBlock(block.id, patch)} />
            )}
          </div>
        </>
      )}
    </aside>
  );
}
