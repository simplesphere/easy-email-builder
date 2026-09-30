import { LayoutTemplate } from 'lucide-react';
import { useEditor } from '@features/editor';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { BlockList } from './block-list';

const DEVICE_WIDTH = { desktop: null, tablet: 500, mobile: 375 } as const;

export function Canvas() {
  const t = useTranslations('canvas');
  const { state, ui } = useEditor();
  const { settings, blocks } = state.document;
  const deviceWidth = DEVICE_WIDTH[ui.device];

  return (
    <div
      data-canvas
      className={cn(
        'relative min-h-[400px] w-full shrink-0 rounded-xl p-6 shadow-sm transition-[width] duration-200',
      )}
      style={{
        width: deviceWidth ?? settings.width,
        maxWidth: '100%',
        background: settings.bgColor,
      }}
    >
      {blocks.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center py-[60px] text-center text-sm text-subtle-foreground">
          <LayoutTemplate size={32} className="mb-3 opacity-40" />
          {t('emptyHint')}
        </div>
      )}
      <div className={cn(blocks.length === 0 && 'min-h-[300px]')}>
        <BlockList blocks={blocks} parent={{ kind: 'root' }} />
      </div>
    </div>
  );
}
