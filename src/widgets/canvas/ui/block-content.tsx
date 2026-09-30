import { useMemo } from 'react';
import { Image as ImageIcon, Play } from 'lucide-react';
import { useTranslations } from '@shared/lib/i18n';
import { SOCIAL_GLYPHS, SOCIAL_NAMES } from '@features/export';
import { sanitizeEmailHtml } from '@shared/lib/html';
import { useEditor } from '@features/editor';
import type {
  ButtonBlock,
  ContainerBlock,
  DividerBlock,
  HtmlBlock,
  ImageBlock,
  MenuBlock,
  SocialBlock,
  SpacerBlock,
  VideoBlock,
} from '@features/editor';
import type { BlockContentProps, TypedBlockProps } from '../model/types';
import { BlockList } from './block-list';
import { FooterContent, ProductContent, QuoteContent } from './composite-content';
import { RichText } from './rich-text';

function ButtonContent({ block }: TypedBlockProps<ButtonBlock>) {
  const full = block.width === 'full';
  return (
    <div style={{ textAlign: block.align }}>
      <span
        className="px-7 py-3.5 font-semibold no-underline"
        style={{
          display: full ? 'block' : 'inline-block',
          width: full ? '100%' : 'auto',
          textAlign: full ? 'center' : undefined,
          background: block.backgroundColor,
          color: block.color,
          borderRadius: block.radius,
        }}
      >
        {block.text}
      </span>
    </div>
  );
}

function ImageContent({ block }: TypedBlockProps<ImageBlock>) {
  const t = useTranslations('canvas');
  if (!block.src) {
    return (
      <div className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-lg bg-muted text-[13px] text-subtle-foreground">
        <ImageIcon size={24} />
        {t('imagePlaceholder')}
      </div>
    );
  }
  return (
    <div style={{ textAlign: block.align }}>
      <img
        src={block.src}
        alt={block.alt}
        className="inline-block max-w-full"
        style={{ width: `${block.width}%`, borderRadius: block.radius }}
      />
    </div>
  );
}

function VideoContent({ block }: TypedBlockProps<VideoBlock>) {
  const t = useTranslations('canvas');
  return (
    <div className="relative flex aspect-video w-full items-center justify-center rounded-lg bg-inverse">
      <img
        src={block.thumbnail}
        alt={t('videoAlt')}
        className="h-full w-full rounded-lg object-cover"
      />
      <span className="absolute flex h-[60px] w-[60px] items-center justify-center rounded-full bg-card/95 text-primary">
        <Play size={24} fill="currentColor" />
      </span>
    </div>
  );
}

function SocialContent({ block }: TypedBlockProps<SocialBlock>) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {block.links.map((link, index) => (
        <span
          key={`${link.platform}-${index}`}
          title={SOCIAL_NAMES[link.platform]}
          className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold"
          style={{ background: block.iconBackground, color: block.iconColor }}
        >
          {SOCIAL_GLYPHS[link.platform]}
        </span>
      ))}
    </div>
  );
}

function MenuContent({ block }: TypedBlockProps<MenuBlock>) {
  return (
    <div className="flex flex-wrap justify-center gap-6 py-2">
      {block.items.map((item, index) => (
        <span key={index} className="text-sm font-medium" style={{ color: block.color }}>
          {item.text}
        </span>
      ))}
    </div>
  );
}

function DividerContent({ block }: TypedBlockProps<DividerBlock>) {
  return (
    <hr
      className="my-2"
      style={{
        borderTopWidth: block.thickness,
        borderTopStyle: block.style,
        borderTopColor: block.color,
      }}
    />
  );
}

function SpacerContent({ block }: TypedBlockProps<SpacerBlock>) {
  const t = useTranslations('canvas');
  return (
    <div
      className="eb-spacer-stripes flex items-center justify-center rounded text-[11px] text-subtle-foreground"
      style={{ height: block.height }}
    >
      {t('spacerLabel', { height: block.height })}
    </div>
  );
}

/**
 * Shows custom HTML the way it will be sent. The markup is sanitized first and
 * pointer events are off so links and images cannot navigate the editor.
 */
function HtmlContent({ block }: TypedBlockProps<HtmlBlock>) {
  const t = useTranslations('canvas');
  const html = useMemo(() => sanitizeEmailHtml(block.code), [block.code]);
  if (!html.trim()) {
    return (
      <pre className="rounded-md border border-dashed border-border-strong bg-subtle p-3 font-mono text-xs text-secondary-foreground">
        {t('emptyHtml')}
      </pre>
    );
  }
  return (
    <div
      className="pointer-events-none overflow-hidden"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function ContainerContent({ block }: TypedBlockProps<ContainerBlock>) {
  const t = useTranslations('canvas');
  const { ui } = useEditor();
  const stacked = ui.device === 'mobile';
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: stacked
          ? '1fr'
          : block.columns.map((column) => `${column.width}fr`).join(' '),
        gap: block.gap,
      }}
    >
      {block.columns.map((column) => (
        <BlockList
          key={column.id}
          blocks={column.blocks}
          parent={{ kind: 'column', containerId: block.id, columnId: column.id }}
          emptyLabel={t('dropHere')}
        />
      ))}
    </div>
  );
}

export function BlockContent({ block }: BlockContentProps) {
  switch (block.type) {
    case 'heading':
    case 'text':
      return <RichText block={block} />;
    case 'button':
      return <ButtonContent block={block} />;
    case 'image':
      return <ImageContent block={block} />;
    case 'video':
      return <VideoContent block={block} />;
    case 'social':
      return <SocialContent block={block} />;
    case 'menu':
      return <MenuContent block={block} />;
    case 'divider':
      return <DividerContent block={block} />;
    case 'spacer':
      return <SpacerContent block={block} />;
    case 'html':
      return <HtmlContent block={block} />;
    case 'container':
      return <ContainerContent block={block} />;
    case 'product':
      return <ProductContent block={block} />;
    case 'quote':
      return <QuoteContent block={block} />;
    case 'footer':
      return <FooterContent block={block} />;
  }
}
