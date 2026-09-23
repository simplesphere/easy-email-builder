import { Bookmark, ChevronDown, ChevronUp, Copy, Trash2 } from 'lucide-react';
import { useEditorActions } from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import type { BlockActionsProps } from '../model/types';

function ActionButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-tooltip={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="flex h-[22px] w-[22px] items-center justify-center rounded text-primary-foreground hover:bg-primary-foreground/20"
    >
      {children}
    </button>
  );
}

export function BlockActions({ blockId }: BlockActionsProps) {
  const t = useTranslations('canvas');
  const actions = useEditorActions();
  return (
    <div className="absolute -top-2.5 right-2 z-[5] flex gap-0.5 rounded-md bg-primary p-0.5">
      <ActionButton label={t('moveUp')} onClick={() => actions.shiftBlock(blockId, -1)}>
        <ChevronUp size={12} />
      </ActionButton>
      <ActionButton label={t('moveDown')} onClick={() => actions.shiftBlock(blockId, 1)}>
        <ChevronDown size={12} />
      </ActionButton>
      <ActionButton label={t('duplicate')} onClick={() => actions.duplicateBlock(blockId)}>
        <Copy size={12} />
      </ActionButton>
      <ActionButton
        label={t('saveBlock')}
        onClick={() => actions.openDialog({ name: 'saveBlock', payload: blockId })}
      >
        <Bookmark size={12} />
      </ActionButton>
      <ActionButton label={t('delete')} onClick={() => actions.deleteBlock(blockId)}>
        <Trash2 size={12} />
      </ActionButton>
    </div>
  );
}
