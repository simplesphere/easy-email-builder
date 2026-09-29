import { escapeHtml } from './html';

/**
 * Snapshots the caret or selection inside `root` so it survives focus moving
 * to a dialog input. Returns null when the selection lives elsewhere.
 */
export function captureRange(root: HTMLElement | null): Range | null {
  const selection = window.getSelection();
  if (!root || !selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  return root.contains(range.commonAncestorContainer) ? range.cloneRange() : null;
}

/**
 * Focuses `root` and puts a previously captured range back as the live
 * selection.
 */
export function restoreRange(root: HTMLElement, range: Range | null): void {
  root.focus();
  const selection = window.getSelection();
  if (!selection || !range) return;
  selection.removeAllRanges();
  selection.addRange(range);
}

/**
 * Restores a captured range and wraps it in a link. A collapsed caret gets
 * the URL itself inserted as the link text.
 */
export function insertLinkAt(root: HTMLElement, range: Range | null, url: string): void {
  restoreRange(root, range);
  if (!range || range.collapsed) {
    const safe = escapeHtml(url);
    document.execCommand('insertHTML', false, `<a href="${safe}">${safe}</a>`);
    return;
  }
  document.execCommand('createLink', false, url);
}
