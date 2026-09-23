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
  if (typeof document === 'undefined') return html.replace(/<[^>]+>/g, '');
  const el = document.createElement('div');
  el.innerHTML = html;
  return el.textContent ?? '';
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
