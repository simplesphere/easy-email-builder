import { Trash2 } from 'lucide-react';
import { SPACER_MAX, SPACER_MIN } from '@features/editor';
import type {
  ButtonBlock,
  ContainerBlock,
  HtmlBlock,
  ImageBlock,
  MenuBlock,
  SocialBlock,
  SocialPlatform,
  SpacerBlock,
  VideoBlock,
} from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import { Field, FieldHelp, Input, Section, Select, Textarea } from '@shared/ui';
import type { BlockUpdater, PaneProps } from '../model/types';
import {
  FooterContent as FooterFields,
  ProductContent as ProductFields,
  QuoteContent as QuoteFields,
} from './composite-content-pane';

const PLATFORMS: ReadonlyArray<SocialPlatform> = [
  'twitter',
  'facebook',
  'instagram',
  'linkedin',
  'youtube',
  'github',
];

const addButtonClass =
  'w-full rounded-[10px] border border-dashed border-border-strong px-3 py-2 text-[13px] text-muted-foreground transition-colors hover:border-inverse hover:text-foreground';

const removeButtonClass =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-subtle-foreground hover:bg-destructive-soft hover:text-destructive';

function ButtonContent({ block, update }: { block: ButtonBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section title={t('title')}>
      <Field label={t('buttonText')} stacked>
        <Input value={block.text} onChange={(event) => update({ text: event.target.value })} />
      </Field>
      <Field label={t('linkUrl')} stacked>
        <Input
          value={block.url}
          placeholder="https://..."
          onChange={(event) => update({ url: event.target.value })}
        />
      </Field>
    </Section>
  );
}

function ImageContent({ block, update }: { block: ImageBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <Field label={t('sourceUrl')} stacked>
        <Input
          value={block.src}
          placeholder="https://..."
          onChange={(event) => update({ src: event.target.value })}
        />
      </Field>
      <Field label={t('altText')} stacked>
        <Input
          value={block.alt}
          placeholder={t('altPlaceholder')}
          onChange={(event) => update({ alt: event.target.value })}
        />
      </Field>
      <Field label={t('clickLink')} stacked>
        <Input
          value={block.link}
          placeholder={t('optional')}
          onChange={(event) => update({ link: event.target.value })}
        />
      </Field>
    </Section>
  );
}

function VideoContent({ block, update }: { block: VideoBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <Field label={t('videoUrl')} stacked>
        <Input
          value={block.url}
          placeholder={t('videoUrlPlaceholder')}
          onChange={(event) => update({ url: event.target.value })}
        />
      </Field>
      <Field label={t('thumbnailUrl')} stacked help={t('videoHelp')}>
        <Input
          value={block.thumbnail}
          onChange={(event) => update({ thumbnail: event.target.value })}
        />
      </Field>
    </Section>
  );
}

function SocialContent({ block, update }: { block: SocialBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  const ts = useTranslations('social');
  const setLink = (index: number, patch: Partial<SocialBlock['links'][number]>) =>
    update({
      links: block.links.map((link, i) => (i === index ? { ...link, ...patch } : link)),
    });
  return (
    <Section title={t('socialLinks')}>
      {block.links.map((link, index) => (
        <div key={index} className="mb-2 flex items-center gap-2">
          <Select
            className="w-[110px] shrink-0"
            aria-label={t('socialLinks')}
            value={link.platform}
            options={PLATFORMS.map((platform) => ({ value: platform, label: ts(platform) }))}
            onValueChange={(platform) => setLink(index, { platform: platform as SocialPlatform })}
          />
          <Input
            value={link.url}
            placeholder="https://..."
            onChange={(event) => setLink(index, { url: event.target.value })}
          />
          <button
            type="button"
            aria-label={t('remove')}
            className={removeButtonClass}
            onClick={() => update({ links: block.links.filter((_, i) => i !== index) })}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className={addButtonClass}
        onClick={() => update({ links: [...block.links, { platform: 'twitter', url: '#' }] })}
      >
        {t('addLink')}
      </button>
    </Section>
  );
}

function MenuContent({ block, update }: { block: MenuBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  const tb = useTranslations('blocks');
  const setItem = (index: number, patch: Partial<MenuBlock['items'][number]>) =>
    update({
      items: block.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  return (
    <Section title={t('menuItems')}>
      {block.items.map((item, index) => (
        <div key={index} className="mb-2 flex items-center gap-2">
          <Input
            value={item.text}
            placeholder={t('label')}
            onChange={(event) => setItem(index, { text: event.target.value })}
          />
          <Input
            value={item.url}
            placeholder={t('url')}
            onChange={(event) => setItem(index, { url: event.target.value })}
          />
          <button
            type="button"
            aria-label={t('remove')}
            className={removeButtonClass}
            onClick={() => update({ items: block.items.filter((_, i) => i !== index) })}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className={addButtonClass}
        onClick={() => update({ items: [...block.items, { text: tb('newMenuItem'), url: '#' }] })}
      >
        {t('addItem')}
      </button>
    </Section>
  );
}

function HtmlContent({ block, update }: { block: HtmlBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section title={t('htmlContent')}>
      <Textarea
        rows={8}
        className="font-mono"
        value={block.code}
        onChange={(event) => update({ code: event.target.value })}
      />
      <FieldHelp>{t('htmlHelp')}</FieldHelp>
    </Section>
  );
}

function SpacerContent({ block, update }: { block: SpacerBlock; update: BlockUpdater }) {
  const t = useTranslations('props');
  return (
    <Section>
      <Field label={t('height')}>
        <div className="flex items-center gap-3">
          <input
            type="range"
            aria-label={t('height')}
            min={SPACER_MIN}
            max={SPACER_MAX}
            value={block.height}
            className="flex-1 accent-primary"
            onChange={(event) => update({ height: Number(event.target.value) })}
          />
          <Input
            type="number"
            className="w-16"
            min={SPACER_MIN}
            max={SPACER_MAX}
            value={block.height}
            onChange={(event) => update({ height: Number(event.target.value) || SPACER_MIN })}
          />
        </div>
      </Field>
    </Section>
  );
}

function ContainerContent({ block }: { block: ContainerBlock }) {
  const t = useTranslations('props');
  return (
    <Section>
      <Field label={t('columns')}>
        <div className="text-right text-[13px] text-secondary-foreground">
          {block.columns.length}
        </div>
      </Field>
      <FieldHelp>{t('columnsHelp')}</FieldHelp>
    </Section>
  );
}

export function ContentPane({ block, update }: PaneProps) {
  const t = useTranslations('props');
  switch (block.type) {
    case 'button':
      return <ButtonContent block={block} update={update} />;
    case 'image':
      return <ImageContent block={block} update={update} />;
    case 'video':
      return <VideoContent block={block} update={update} />;
    case 'social':
      return <SocialContent block={block} update={update} />;
    case 'menu':
      return <MenuContent block={block} update={update} />;
    case 'html':
      return <HtmlContent block={block} update={update} />;
    case 'spacer':
      return <SpacerContent block={block} update={update} />;
    case 'container':
      return <ContainerContent block={block} />;
    case 'product':
      return <ProductFields block={block} update={update} />;
    case 'quote':
      return <QuoteFields block={block} update={update} />;
    case 'footer':
      return <FooterFields block={block} update={update} />;
    default:
      return <FieldHelp>{t('noContentProps')}</FieldHelp>;
  }
}
