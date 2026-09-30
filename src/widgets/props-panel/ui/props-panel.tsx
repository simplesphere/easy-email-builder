import { useEffect } from 'react';
import { X } from 'lucide-react';
import { findBlock, useEditor, useEditorActions } from '@features/editor';
import type { Block, PropsTab } from '@features/editor';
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
  const hasContent = block ? !NO_CONTENT_TAB.includes(block.type) : false;

  const blockId = block?.id ?? null;
  useEffect(() => {
    if (blockId) setPropsTab(hasContent ? 'content' : 'style');
  }, [blockId, hasContent, setPropsTab]);

  if (!block) return null;

  const items: Array<{ value: PropsTab; label: string }> = [
    ...(hasContent ? [{ value: 'content' as const, label: t('tabContent') }] : []),
    { value: 'style', label: t('tabStyle') },
    { value: 'advanced', label: t('tabAdvanced') },
  ];
  const update = (patch: Partial<Block>) => updateBlock(block.id, patch);

  return (
    <>
      <div className="sticky top-0 z-[1] rounded-t-panel bg-card">
        <Tabs<PropsTab> className="px-3" value={ui.propsTab} items={items} onChange={setPropsTab} />
        <div className="flex items-center justify-between border-b border-border px-5 py-2.5">
          <h2 className="text-[13px] font-semibold">{tb(block.type)}</h2>
          <IconButton size="sm" label={t('title')} onClick={() => select(null)}>
            <X size={16} />
          </IconButton>
        </div>
      </div>
      {ui.propsTab === 'content' && hasContent && <ContentPane block={block} update={update} />}
      {ui.propsTab === 'style' && <StylePane block={block} update={update} />}
      {ui.propsTab === 'advanced' && <AdvancedPane block={block} update={update} />}
    </>
  );
}
