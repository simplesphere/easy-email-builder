import { mergeTagHtml } from '@shared/lib/html';

/**
 * Inserts a merge-tag chip at the caret of the given editable element, or
 * appends it when the selection lives elsewhere. Returns the updated HTML.
 */
export function insertMergeTagInto(target: HTMLElement, key: string): string {
  target.focus();
  const template = document.createElement('template');
  template.innerHTML = mergeTagHtml(key);
  const chip = template.content.firstElementChild as HTMLElement;
  const space = document.createTextNode(' ');
  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0 && target.contains(selection.anchorNode)) {
    const range = selection.getRangeAt(0);
    range.deleteContents();
    range.insertNode(chip);
    chip.after(space);
    range.setStartAfter(space);
    range.setEndAfter(space);
    selection.removeAllRanges();
    selection.addRange(range);
  } else {
    target.appendChild(chip);
    target.appendChild(space);
  }
  return target.innerHTML;
}
