import { createId } from '@shared/lib/id';
import { DEFAULT_VIDEO_THUMB } from './defaults';
import type {
  Block,
  BlockBase,
  BlockType,
  BrandKit,
  ButtonBlock,
  Column,
  ContainerBlock,
  DividerBlock,
  FooterBlock,
  HtmlBlock,
  ProductBlock,
  QuoteBlock,
  ImageBlock,
  MenuBlock,
  RichTextBlock,
  SocialBlock,
  SpacerBlock,
  VideoBlock,
} from './types';

function base(type: BlockType): BlockBase {
  return {
    id: createId(),
    type,
    padding: { top: 8, right: 8, bottom: 8, left: 8 },
    margin: { top: 0, right: 0, bottom: 4, left: 0 },
    background: { mode: 'none', color: '#ffffff', image: '', size: 'cover', position: 'center' },
    hideOnMobile: false,
    conditions: [],
    customClass: '',
  };
}

export function createHeading(brand: BrandKit, html: string): RichTextBlock {
  return {
    ...base('heading'),
    type: 'heading',
    html,
    align: 'left',
    fontSize: brand.headingSize,
    color: brand.headingColor,
    fontFamily: brand.headingFont,
  };
}

export function createText(brand: BrandKit, html: string): RichTextBlock {
  return {
    ...base('text'),
    type: 'text',
    html,
    align: 'left',
    fontSize: brand.bodySize,
    color: brand.textColor,
    fontFamily: brand.bodyFont,
  };
}

export function createButton(
  brand: BrandKit,
  input: { text: string; url: string; align?: ButtonBlock['align'] },
): ButtonBlock {
  return {
    ...base('button'),
    type: 'button',
    text: input.text,
    url: input.url || '#',
    align: input.align ?? 'center',
    backgroundColor: brand.primaryColor,
    color: '#ffffff',
    radius: brand.buttonRadius,
    width: 'auto',
  };
}

export function createImage(input: { src: string; alt: string; link: string }): ImageBlock {
  return {
    ...base('image'),
    type: 'image',
    src: input.src,
    alt: input.alt,
    link: input.link,
    width: 100,
    align: 'center',
    radius: 8,
  };
}

export function createVideo(input: { url: string; thumbnail: string }): VideoBlock {
  return {
    ...base('video'),
    type: 'video',
    url: input.url || '#',
    thumbnail: input.thumbnail || DEFAULT_VIDEO_THUMB,
  };
}

export function createSocial(): SocialBlock {
  return {
    ...base('social'),
    type: 'social',
    links: [
      { platform: 'twitter', url: '#' },
      { platform: 'facebook', url: '#' },
      { platform: 'instagram', url: '#' },
      { platform: 'linkedin', url: '#' },
    ],
    iconBackground: '#334155',
    iconColor: '#ffffff',
  };
}

export function createMenu(brand: BrandKit, labels: string[]): MenuBlock {
  return {
    ...base('menu'),
    type: 'menu',
    items: labels.map((text) => ({ text, url: '#' })),
    color: brand.linkColor,
  };
}

export function createDivider(): DividerBlock {
  return { ...base('divider'), type: 'divider', color: '#e2e8f0', thickness: 1, style: 'solid' };
}

export function createSpacer(height: number): SpacerBlock {
  return { ...base('spacer'), type: 'spacer', height };
}

export function createHtml(code: string): HtmlBlock {
  return { ...base('html'), type: 'html', code };
}

export function createProduct(
  brand: BrandKit,
  input: Partial<Omit<ProductBlock, keyof BlockBase | 'type'>> = {},
): ProductBlock {
  return {
    ...base('product'),
    type: 'product',
    image: '',
    title: 'Product name',
    description: 'A short description of what makes this product great.',
    price: '$49.00',
    buttonText: 'Buy now',
    url: '#',
    accentColor: brand.primaryColor,
    textColor: brand.textColor,
    ...input,
  };
}

export function createQuote(
  brand: BrandKit,
  input: Partial<Omit<QuoteBlock, keyof BlockBase | 'type'>> = {},
): QuoteBlock {
  return {
    ...base('quote'),
    type: 'quote',
    text: 'This product changed the way our team works. Highly recommended.',
    author: 'Jane Doe',
    role: 'Head of Marketing, Acme',
    avatar: '',
    accentColor: brand.primaryColor,
    textColor: brand.textColor,
    ...input,
  };
}

export function createFooter(
  brand: BrandKit,
  input: Partial<Omit<FooterBlock, keyof BlockBase | 'type'>> = {},
): FooterBlock {
  return {
    ...base('footer'),
    type: 'footer',
    company: 'Acme Co',
    address: '123 Market Street, San Francisco, CA',
    note: 'You are receiving this email because you signed up at acme.com.',
    unsubscribeText: 'Unsubscribe',
    viewInBrowserText: 'View in browser',
    color: '#64748b',
    linkColor: brand.linkColor,
    fontSize: 12,
    ...input,
  };
}

export function createColumn(width: number): Column {
  return { id: createId('col'), width, blocks: [] };
}

export function createContainer(widths: number[]): ContainerBlock {
  return {
    ...base('container'),
    type: 'container',
    columns: widths.map(createColumn),
    gap: 12,
  };
}

/**
 * Deep-copies a block tree assigning fresh ids so duplicates and saved blocks
 * never collide with the originals.
 */
export function cloneBlock(block: Block): Block {
  if (block.type === 'container') {
    return {
      ...block,
      id: createId(),
      columns: block.columns.map((column) => ({
        ...column,
        id: createId('col'),
        blocks: column.blocks.map(cloneBlock),
      })),
    };
  }
  return { ...block, id: createId() };
}
