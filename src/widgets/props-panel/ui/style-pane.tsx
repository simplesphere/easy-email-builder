import type {
  Align,
  ButtonBlock,
  ButtonWidth,
  ContainerBlock,
  DividerBlock,
  DividerStyle,
  FooterBlock,
  ImageBlock,
  ProductBlock,
  QuoteBlock,
  MenuBlock,
  RichTextBlock,
  SocialBlock,
  TextAlign,
} from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import { Section } from '@shared/ui';
import type { BlockUpdater, PaneProps } from '../model/types';
import { BackgroundSection } from './background-section';
import { AlignSegment, ColorRow, NumberRow, SelectRow } from './controls';
import { SpacingSection } from './spacing-section';

function RichTextStyle({ block, update }: { block: RichTextBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section title={t('typography')}>
      <AlignSegment<TextAlign>
        value={block.align}
        onChange={(align) => update({ align })}
        justify
      />
      <NumberRow
        label={t('fontSize')}
        value={block.fontSize}
        min={10}
        max={80}
        onChange={(fontSize) => update({ fontSize })}
      />
      <ColorRow label={t('color')} value={block.color} onChange={(color) => update({ color })} />
    </Section>
  );
}

function ButtonStyle({ block, update }: { block: ButtonBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section title={t('title')}>
      <AlignSegment<Align> value={block.align} onChange={(align) => update({ align })} />
      <ColorRow
        label={t('background')}
        value={block.backgroundColor}
        onChange={(backgroundColor) => update({ backgroundColor })}
      />
      <ColorRow
        label={t('textColor')}
        value={block.color}
        onChange={(color) => update({ color })}
      />
      <NumberRow
        label={t('borderRadius')}
        value={block.radius}
        min={0}
        max={40}
        onChange={(radius) => update({ radius })}
      />
      <SelectRow
        label={t('width')}
        value={block.width}
        onChange={(width) => update({ width: width as ButtonWidth })}
        options={[
          { value: 'auto', label: t('fitContent') },
          { value: 'full', label: t('fullWidth') },
        ]}
      />
    </Section>
  );
}

function ImageStyle({ block, update }: { block: ImageBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <NumberRow
        label={t('widthPercent')}
        value={block.width}
        min={10}
        max={100}
        onChange={(width) => update({ width })}
      />
      <AlignSegment<Align> value={block.align} onChange={(align) => update({ align })} />
      <NumberRow
        label={t('borderRadius')}
        value={block.radius}
        min={0}
        max={40}
        onChange={(radius) => update({ radius })}
      />
    </Section>
  );
}

function DividerStyleSection({ block, update }: { block: DividerBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <ColorRow label={t('color')} value={block.color} onChange={(color) => update({ color })} />
      <NumberRow
        label={t('thickness')}
        value={block.thickness}
        min={1}
        max={20}
        onChange={(thickness) => update({ thickness })}
      />
      <SelectRow
        label={t('style')}
        value={block.style}
        onChange={(style) => update({ style: style as DividerStyle })}
        options={[
          { value: 'solid', label: t('solid') },
          { value: 'dashed', label: t('dashed') },
          { value: 'dotted', label: t('dotted') },
        ]}
      />
    </Section>
  );
}

function ContainerStyle({ block, update }: { block: ContainerBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <NumberRow
        label={t('columnGap')}
        value={block.gap}
        min={0}
        max={60}
        onChange={(gap) => update({ gap })}
      />
    </Section>
  );
}

function SocialStyle({ block, update }: { block: SocialBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <ColorRow
        label={t('iconBackground')}
        value={block.iconBackground}
        onChange={(iconBackground) => update({ iconBackground })}
      />
      <ColorRow
        label={t('iconColor')}
        value={block.iconColor}
        onChange={(iconColor) => update({ iconColor })}
      />
    </Section>
  );
}

function MenuStyle({ block, update }: { block: MenuBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <ColorRow
        label={t('linkColor')}
        value={block.color}
        onChange={(color) => update({ color })}
      />
    </Section>
  );
}

function AccentStyle({
  block,
  update,
}: {
  block: ProductBlock | QuoteBlock;
  update: BlockUpdater;
}) {
  const t = useTranslations('props');
  return (
    <Section>
      <ColorRow
        label={t('accentColor')}
        value={block.accentColor}
        onChange={(accentColor) => update({ accentColor })}
      />
      <ColorRow
        label={t('textColor')}
        value={block.textColor}
        onChange={(textColor) => update({ textColor })}
      />
    </Section>
  );
}

function FooterStyle({ block, update }: { block: FooterBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <NumberRow
        label={t('fontSize')}
        value={block.fontSize}
        min={10}
        max={18}
        onChange={(fontSize) => update({ fontSize })}
      />
      <ColorRow label={t('color')} value={block.color} onChange={(color) => update({ color })} />
      <ColorRow
        label={t('linkColor')}
        value={block.linkColor}
        onChange={(linkColor) => update({ linkColor })}
      />
    </Section>
  );
}

function TypeStyle({ block, update }: PaneProps) {
  switch (block.type) {
    case 'heading':
    case 'text':
      return <RichTextStyle block={block} update={update} />;
    case 'button':
      return <ButtonStyle block={block} update={update} />;
    case 'image':
      return <ImageStyle block={block} update={update} />;
    case 'divider':
      return <DividerStyleSection block={block} update={update} />;
    case 'container':
      return <ContainerStyle block={block} update={update} />;
    case 'social':
      return <SocialStyle block={block} update={update} />;
    case 'menu':
      return <MenuStyle block={block} update={update} />;
    case 'product':
    case 'quote':
      return <AccentStyle block={block} update={update} />;
    case 'footer':
      return <FooterStyle block={block} update={update} />;
    default:
      return null;
  }
}

export function StylePane({ block, update }: PaneProps) {
  return (
    <>
      <TypeStyle block={block} update={update} />
      <SpacingSection block={block} update={update} />
      <BackgroundSection block={block} update={update} />
    </>
  );
}
