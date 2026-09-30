import {
  createButton,
  createContainer,
  createDivider,
  createFooter,
  createHeading,
  createHtml,
  createImage,
  createMenu,
  createProduct,
  createQuote,
  createSocial,
  createSpacer,
  createText,
  createVideo,
} from '@features/editor';
import type { Block, BrandKit, ContainerBlock, RichTextBlock } from '@features/editor';
import { textToHtml } from '@shared/lib/html';
import type { TemplateBlockSpec, TextSpecStyle } from './types';

function styleText<T extends RichTextBlock>(block: T, spec: TextSpecStyle): T {
  return {
    ...block,
    ...(spec.align ? { align: spec.align } : {}),
    ...(spec.color ? { color: spec.color } : {}),
    ...(spec.fontSize ? { fontSize: spec.fontSize } : {}),
  };
}

function equalWidths(count: number): number[] {
  const width = Math.floor((100 / count) * 100) / 100;
  return Array.from({ length: count }, (_, index) =>
    index === count - 1 ? Math.round((100 - width * (count - 1)) * 100) / 100 : width,
  );
}

function containerFromSpec(
  spec: Extract<TemplateBlockSpec, { type: 'container' }>,
  brand: BrandKit,
): ContainerBlock {
  const block = createContainer(spec.widths ?? equalWidths(spec.columns.length));
  const padding = spec.padding ?? block.padding.top;
  return {
    ...block,
    padding: { top: padding, right: padding, bottom: padding, left: padding },
    background: spec.background
      ? { ...block.background, mode: 'color', color: spec.background }
      : block.background,
    columns: block.columns.map((column, index) => ({
      ...column,
      blocks: (spec.columns[index] ?? []).map((child) => specToBlock(child, brand)),
    })),
  };
}

/**
 * Turns a declarative block spec into a concrete block styled with the brand
 * kit. Shared by starter templates and AI generated layouts.
 */
export function specToBlock(spec: TemplateBlockSpec, brand: BrandKit): Block {
  switch (spec.type) {
    case 'heading':
      return styleText(createHeading(brand, textToHtml(spec.html)), spec);
    case 'text':
      return styleText(createText(brand, textToHtml(spec.html)), spec);
    case 'spacer':
      return createSpacer(spec.height);
    case 'button': {
      const block = createButton(brand, { text: spec.text, url: spec.url, align: spec.align });
      return {
        ...block,
        ...(spec.background ? { backgroundColor: spec.background } : {}),
        ...(spec.color ? { color: spec.color } : {}),
      };
    }
    case 'divider':
      return createDivider();
    case 'image':
      return {
        ...createImage({ src: spec.src, alt: spec.alt, link: spec.link ?? '' }),
        ...(spec.width ? { width: spec.width } : {}),
        ...(spec.radius !== undefined ? { radius: spec.radius } : {}),
      };
    case 'video':
      return createVideo({ url: spec.url, thumbnail: spec.thumbnail });
    case 'html':
      return createHtml(spec.code);
    case 'social':
      return createSocial();
    case 'menu':
      return createMenu(brand, spec.items);
    case 'product':
      return createProduct(brand, {
        title: spec.title,
        description: spec.description,
        price: spec.price,
        buttonText: spec.buttonText,
        url: spec.url,
        image: spec.image ?? '',
      });
    case 'quote':
      return createQuote(brand, { text: spec.text, author: spec.author, role: spec.role });
    case 'footer':
      return createFooter(brand, {
        ...(spec.company ? { company: spec.company } : {}),
        ...(spec.address ? { address: spec.address } : {}),
        ...(spec.note !== undefined ? { note: spec.note } : {}),
      });
    case 'container':
      return containerFromSpec(spec, brand);
  }
}

export function specsToBlocks(specs: TemplateBlockSpec[], brand: BrandKit): Block[] {
  return specs.map((spec) => specToBlock(spec, brand));
}
