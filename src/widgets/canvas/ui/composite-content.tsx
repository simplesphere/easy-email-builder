import { Image as ImageIcon, Quote } from 'lucide-react';
import type { FooterBlock, ProductBlock, QuoteBlock } from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import type { TypedBlockProps } from '../model/types';

export function ProductContent({ block }: TypedBlockProps<ProductBlock>) {
  const t = useTranslations('canvas');
  return (
    <div className="flex gap-4" style={{ color: block.textColor }}>
      <div className="w-2/5 shrink-0">
        {block.image ? (
          <img src={block.image} alt={block.title} className="w-full rounded-lg object-cover" />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-lg bg-muted text-subtle-foreground">
            <ImageIcon size={24} />
            <span className="sr-only">{t('imagePlaceholder')}</span>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="text-lg font-bold">{block.title}</div>
        <div className="text-sm leading-relaxed opacity-80">{block.description}</div>
        <div className="text-base font-semibold" style={{ color: block.accentColor }}>
          {block.price}
        </div>
        <span
          className="mt-1 inline-block w-fit rounded-md px-4 py-2 text-sm font-semibold text-primary-foreground"
          style={{ background: block.accentColor }}
        >
          {block.buttonText}
        </span>
      </div>
    </div>
  );
}

export function QuoteContent({ block }: TypedBlockProps<QuoteBlock>) {
  return (
    <blockquote
      className="border-l-4 pl-4"
      style={{ borderColor: block.accentColor, color: block.textColor }}
    >
      <Quote size={18} className="mb-2 opacity-40" style={{ color: block.accentColor }} />
      <p className="text-base leading-relaxed italic">{block.text}</p>
      <footer className="mt-3 flex items-center gap-3">
        {block.avatar ? (
          <img
            src={block.avatar}
            alt={block.author}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-primary-foreground"
            style={{ background: block.accentColor }}
          >
            {block.author.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="text-sm">
          <span className="block font-semibold">{block.author}</span>
          <span className="block opacity-70">{block.role}</span>
        </span>
      </footer>
    </blockquote>
  );
}

export function FooterContent({ block }: TypedBlockProps<FooterBlock>) {
  return (
    <div
      className="text-center leading-relaxed"
      style={{ color: block.color, fontSize: block.fontSize }}
    >
      <div className="font-semibold">{block.company}</div>
      <div>{block.address}</div>
      {block.note && <div className="mt-2 opacity-80">{block.note}</div>}
      <div className="mt-2 flex justify-center gap-3">
        <span className="underline" style={{ color: block.linkColor }}>
          {block.unsubscribeText}
        </span>
        <span className="underline" style={{ color: block.linkColor }}>
          {block.viewInBrowserText}
        </span>
      </div>
    </div>
  );
}
