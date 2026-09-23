import {
  createButton,
  createDivider,
  createFooter,
  createHeading,
  createImage,
  createMenu,
  createProduct,
  createQuote,
  createSocial,
  createSpacer,
  createText,
} from '@features/editor';
import type { Block, BrandKit } from '@features/editor';
import { textToHtml } from '@shared/lib/html';
import type { TemplateBlockSpec } from './types';

/**
 * Turns a declarative block spec into a concrete block styled with the brand
 * kit. Shared by starter templates and AI generated layouts.
 */
export function specToBlock(spec: TemplateBlockSpec, brand: BrandKit): Block {
  switch (spec.type) {
    case 'heading': {
      const block = createHeading(brand, textToHtml(spec.html));
      return spec.align ? { ...block, align: spec.align } : block;
    }
    case 'text': {
      const block = createText(brand, textToHtml(spec.html));
      return spec.align ? { ...block, align: spec.align } : block;
    }
    case 'spacer':
      return createSpacer(spec.height);
    case 'button':
      return createButton(brand, { text: spec.text, url: spec.url, align: spec.align });
    case 'divider':
      return createDivider();
    case 'image':
      return createImage({ src: spec.src, alt: spec.alt, link: spec.link ?? '' });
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
  }
}

export function specsToBlocks(specs: TemplateBlockSpec[], brand: BrandKit): Block[] {
  return specs.map((spec) => specToBlock(spec, brand));
}
