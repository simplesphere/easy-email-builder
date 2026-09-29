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
  if (SAFE_URL.test(compact) || !HAS_SCHEME.test(compact)) return url.trim();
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

const ALLOWED_TAGS = new Set([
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
const DROPPED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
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
const UNSAFE_STYLE = /url\s*\(|expression\s*\(|javascript:|@import|behavior\s*:/i;

function keepAttribute(el: Element, name: string, value: string): boolean {
  switch (name) {
    case 'href':
      return el.tagName === 'A';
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
}

function cleanElement(el: Element): void {
  for (const attr of Array.from(el.attributes)) {
    if (!keepAttribute(el, attr.name, attr.value)) el.removeAttribute(attr.name);
  }
  const href = el.getAttribute('href');
  if (href !== null) el.setAttribute('href', safeUrl(href));
}

function cleanTree(parent: Node): void {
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
    cleanTree(el);
    if (ALLOWED_TAGS.has(el.tagName)) cleanElement(el);
    else el.replaceWith(...Array.from(el.childNodes));
  }
}

/**
 * Restricts rich-text HTML to the inline formatting the editor produces.
 * Parsing happens in an inert document, so event handlers never fire, and
 * anything outside the allowlist is unwrapped or dropped. Without a DOM (SSR)
 * a conservative regex pass strips scripts, handlers and unsafe URLs.
 */
export function sanitizeRichHtml(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return html
      .replace(/<(script|style|iframe|object|embed|svg)[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript:/gi, '');
  }
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  cleanTree(body);
  return body.innerHTML;
}
