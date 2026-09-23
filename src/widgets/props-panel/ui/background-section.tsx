import { useTranslations } from '@shared/lib/i18n';
import { Field, Input, Section, Tabs } from '@shared/ui';
import type { BgMode, BgPosition, BgSize } from '@features/editor';
import type { SpacingSectionProps } from '../model/types';
import { ColorRow, SelectRow } from './controls';

export function BackgroundSection({ block, update }: SpacingSectionProps) {
  const t = useTranslations('props');
  const bg = block.background;
  const setBg = (patch: Partial<typeof bg>) => update({ background: { ...bg, ...patch } });

  return (
    <Section title={t('background')}>
      <Tabs<BgMode>
        variant="pill"
        className="mb-3"
        value={bg.mode}
        onChange={(mode) => setBg({ mode })}
        items={[
          { value: 'color', label: t('bgColor') },
          { value: 'image', label: t('bgImage') },
          { value: 'none', label: t('bgNone') },
        ]}
      />
      {bg.mode === 'color' && (
        <ColorRow label={t('color')} value={bg.color} onChange={(color) => setBg({ color })} />
      )}
      {bg.mode === 'image' && (
        <>
          <Field label={t('imageUrl')} stacked>
            <Input
              value={bg.image}
              placeholder="https://..."
              onChange={(event) => setBg({ image: event.target.value })}
            />
          </Field>
          <SelectRow
            label={t('size')}
            value={bg.size}
            onChange={(size) => setBg({ size: size as BgSize })}
            options={[
              { value: 'cover', label: t('cover') },
              { value: 'contain', label: t('contain') },
              { value: 'auto', label: t('original') },
            ]}
          />
          <SelectRow
            label={t('position')}
            value={bg.position}
            onChange={(position) => setBg({ position: position as BgPosition })}
            options={[
              { value: 'center', label: t('center') },
              { value: 'top', label: t('top') },
              { value: 'bottom', label: t('bottom') },
              { value: 'left', label: t('left') },
              { value: 'right', label: t('right') },
            ]}
          />
        </>
      )}
    </Section>
  );
}
