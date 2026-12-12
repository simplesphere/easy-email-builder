import type { SanitizePolicy } from './types';

/**
 * Escapes text for safe insertion into an HTML attribute or text node.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Converts an HTML fragment to plain text, collapsing tags while keeping
 * merge-tag placeholders intact.
 */
export function htmlToText(html: string): string {
  if (typeof DOMParser === 'undefined') return html.replace(/<[^>]+>/g, '');
  return new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '';
}

/**
 * Turns plain text into an HTML fragment, preserving line breaks and wrapping
 * `{{tag}}` tokens in merge-tag chips.
 */
export function textToHtml(text: string): string {
  return escapeHtml(text)
    .replace(/\{\{(\w+)\}\}/g, (_m, key: string) => mergeTagHtml(key))
    .replace(/\n/g, '<br>');
}

/**
 * Renders the canonical merge-tag chip markup used in editable content.
 */
export function mergeTagHtml(key: string): string {
  return `<span class="eb-merge-tag" contenteditable="false" data-merge="${escapeHtml(key)}">{{${escapeHtml(key)}}}</span>`;
}

/**
 * Strips editor-only merge-tag chips back to raw `{{tag}}` tokens for export.
 */
export function stripMergeTagChips(html: string): string {
  return html.replace(
    /<span class="eb-merge-tag"[^>]*data-merge="([^"]+)"[^>]*>[^<]*<\/span>/g,
    (_m, key: string) => `{{${key}}}`,
  );
}

const SAFE_URL = /^(https?:|mailto:|tel:|#|\/|\{\{)/i;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/**
 * Neutralises `javascript:`, `data:` and other script-capable URLs. Relative
 * paths, anchors and `{{mergeTag}}` placeholders pass through untouched.
 */
export function safeUrl(url: string): string {
  const compact = Array.from(url)
    .filter((char) => char.charCodeAt(0) > 32)
    .join('');
  if (!compact) return '';
  // An empty merge tag must not leave a script scheme behind it.
  const rest = compact.replace(/^(\{\{\w+\}\})+/, '');
  if (!rest || SAFE_URL.test(rest) || !HAS_SCHEME.test(rest)) return url.trim();
  return '#';
}

/**
 * Normalises a user-typed link: bare domains get `https://`, unsafe schemes
 * are neutralised.
 */
export function normalizeLinkUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || SAFE_URL.test(trimmed) || HAS_SCHEME.test(trimmed)) return safeUrl(trimmed);
  return `https://${trimmed}`;
}

const RICH_TAGS = new Set([
  'A',
  'B',
  'BR',
  'DIV',
  'EM',
  'FONT',
  'H1',
  'H2',
  'H3',
  'I',
  'LI',
  'OL',
  'P',
  'S',
  'SPAN',
  'STRIKE',
  'STRONG',
  'SUB',
  'SUP',
  'U',
  'UL',
]);
const EMAIL_TAGS = new Set([
  ...RICH_TAGS,
  'BLOCKQUOTE',
  'CENTER',
  'H4',
  'H5',
  'H6',
  'HR',
  'IMG',
  'SMALL',
  'TABLE',
  'TBODY',
  'TD',
  'TFOOT',
  'TH',
  'THEAD',
  'TR',
]);
const DROPPED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'FRAME',
  'FRAMESET',
  'OBJECT',
  'EMBED',
  'APPLET',
  'BASE',
  'TEMPLATE',
  'NOSCRIPT',
  'SVG',
  'MATH',
  'LINK',
  'META',
  'FORM',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'BUTTON',
]);
const EMAIL_ATTRS = new Set([
  'align',
  'alt',
  'bgcolor',
  'border',
  'cellpadding',
  'cellspacing',
  'colspan',
  'dir',
  'height',
  'lang',
  'role',
  'rowspan',
  'title',
  'valign',
  'width',
]);
const UNSAFE_STYLE = /url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:|-moz-binding/i;
const SAFE_IMAGE_SRC = /^(https?:|cid:|\{\{)/i;

const richPolicy: SanitizePolicy = {
  tags: RICH_TAGS,
  keep: (el, name, value) => {
    switch (name) {
      case 'href':
      case 'target':
      case 'rel':
        return el.tagName === 'A';
      case 'color':
        return el.tagName === 'FONT';
      case 'style':
        return !UNSAFE_STYLE.test(value);
      case 'class':
        return value === 'eb-merge-tag';
      case 'contenteditable':
        return value === 'false';
      case 'data-merge':
        return /^\w+$/.test(value);
      default:
        return false;
    }
  },
};

const emailPolicy: SanitizePolicy = {
  tags: EMAIL_TAGS,
  keep: (el, name, value) => {
    if (EMAIL_ATTRS.has(name) || name.startsWith('aria-')) return true;
    switch (name) {
      case 'href':
      case 'target':
      case 'rel':
        return el.tagName === 'A';
      case 'src':
        return el.tagName === 'IMG' && SAFE_IMAGE_SRC.test(value.trim());
      case 'style':
        return !UNSAFE_STYLE.test(value);
      case 'class':
        return /^[\w\s-]*$/.test(value);
      default:
        return false;
    }
  },
};

function cleanElement(el: Element, policy: SanitizePolicy): void {
  for (const attr of Array.from(el.attributes)) {
    if (!policy.keep(el, attr.name.toLowerCase(), attr.value)) el.removeAttribute(attr.name);
  }
  const href = el.getAttribute('href');
  if (href !== null) el.setAttribute('href', safeUrl(href));
}

function cleanTree(parent: Node, policy: SanitizePolicy): void {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === Node.COMMENT_NODE) {
      node.remove();
      continue;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) continue;
    const el = node as Element;
    if (DROPPED_TAGS.has(el.tagName)) {
      el.remove();
      continue;
    }
    cleanTree(el, policy);
    if (policy.tags.has(el.tagName)) cleanElement(el, policy);
    else el.replaceWith(...Array.from(el.childNodes));
  }
}

function sanitizeWith(html: string, policy: SanitizePolicy): string {
  // shortcut: without a DOM, markup is escaped (formatting lost), provide a DOM (jsdom) to keep it.
  if (typeof DOMParser === 'undefined') return escapeHtml(html);
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  cleanTree(body, policy);
  return body.innerHTML;
}

/**
 * Restricts rich-text HTML to the inline formatting the editor produces.
 * Parsing happens in an inert document, so event handlers never fire, and
 * anything outside the allowlist is unwrapped or dropped. Without a DOM (SSR)
 * the markup is escaped, since a regex pass cannot sanitize HTML safely.
 */
export function sanitizeRichHtml(html: string): string {
  return sanitizeWith(html, richPolicy);
}

/**
 * Sanitizes author-supplied email markup (HTML blocks, code view edits). Keeps
 * the table layout vocabulary email clients understand, drops scripts, frames,
 * forms, event handlers, comments and script-capable URLs.
 */
export function sanitizeEmailHtml(html: string): string {
  return sanitizeWith(html, emailPolicy);
}

/**
 * Converts literal `{{tag}}` tokens in text nodes into editor merge-tag chips,
 * leaving tokens inside attributes (such as hrefs) untouched.
 */
export function chipMergeTags(html: string): string {
  if (typeof DOMParser === 'undefined') return html;
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  const walker = body.ownerDocument.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const targets: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (/\{\{\w+\}\}/.test(node.data) && !node.parentElement?.closest('.eb-merge-tag')) {
      targets.push(node);
    }
  }
  for (const node of targets) {
    const holder = body.ownerDocument.createElement('span');
    holder.innerHTML = escapeHtml(node.data).replace(/\{\{(\w+)\}\}/g, (_m, key: string) =>
      mergeTagHtml(key),
    );
    node.replaceWith(...Array.from(holder.childNodes));
  }
  return body.innerHTML;
}
