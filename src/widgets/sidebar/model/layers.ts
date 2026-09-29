import type { Block } from '@features/editor';

const MAX_PREVIEW = 32;

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Short plain-text hint shown next to a block in the layers tree so
 * similar blocks (three text blocks, two buttons) can be told apart.
 */
export function layerPreview(block: Block): string {
  let text = '';
  if (block.type === 'heading' || block.type === 'text') text = stripHtml(block.html);
  else if (block.type === 'button') text = block.text;
  else if (block.type === 'product') text = block.title;
  else if (block.type === 'quote') text = block.author;
  return text.length > MAX_PREVIEW ? `${text.slice(0, MAX_PREVIEW)}...` : text;
}
