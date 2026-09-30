import type { FormatFrame } from './types';

const BLOCK_TAGS = new Set([
  '!doctype',
  'html',
  'head',
  'body',
  'meta',
  'title',
  'style',
  'link',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'td',
  'th',
  'div',
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'blockquote',
  'center',
  'hr',
  'xml',
]);
const VOID_TAGS = new Set(['!doctype', 'meta', 'link', 'hr', 'br', 'img', 'input']);
const TOKEN = /(<!--[\s\S]*?-->|<[^>]+>)/g;
const INDENT = '  ';

function tagName(tag: string): string {
  return (/^<\/?\s*([!\w:-]+)/.exec(tag)?.[1] ?? '').toLowerCase();
}

/**
 * Pretty-prints HTML for reading and editing. Only whitespace between
 * block-level tags is touched, so inline content (links, merge tags, spaces
 * between words) renders exactly as before.
 */
export function formatHtml(html: string): string {
  const out: string[] = [];
  const stack: FormatFrame[] = [];
  let line = '';
  const flush = () => {
    if (line.trim()) out.push(line.replace(/\s+$/, ''));
    line = '';
  };
  const pad = () => INDENT.repeat(stack.length);

  for (const part of html.split(TOKEN)) {
    if (!part) continue;
    if (part.startsWith('<!--')) {
      flush();
      out.push(pad() + part);
      continue;
    }
    if (!part.startsWith('<')) {
      if (part.trim()) line += line ? part : pad() + part.replace(/^\s+/, '');
      else if (line && stack.length && !stack[stack.length - 1]!.hasBlockChild) line += ' ';
      continue;
    }
    const name = tagName(part);
    const closing = part.startsWith('</');
    if (!BLOCK_TAGS.has(name)) {
      line += line ? part : pad() + part;
      continue;
    }
    if (closing) {
      const frame = stack.pop();
      if (frame?.hasBlockChild || !line) {
        flush();
        out.push(pad() + part);
      } else {
        line += part;
        flush();
      }
      continue;
    }
    if (stack.length) stack[stack.length - 1]!.hasBlockChild = true;
    flush();
    line = pad() + part;
    if (VOID_TAGS.has(name) || part.endsWith('/>')) flush();
    else stack.push({ name, hasBlockChild: false });
  }
  flush();
  return out.join('\n');
}

/**
 * Collapses formatting whitespace so two HTML strings can be compared for
 * meaningful differences.
 */
export function normalizeHtml(html: string): string {
  return html.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
}
