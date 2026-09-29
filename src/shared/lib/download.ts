/**
 * Triggers a browser download of a text blob under the given filename. The
 * anchor is attached for Firefox and the object URL outlives the click so
 * Safari can finish reading it.
 */
export function downloadTextFile(content: string, filename: string, mime = 'text/html'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Produces a filesystem-safe slug from a free-text title.
 */
export function slugify(value: string, fallback = 'email'): string {
  const slug = value
    .trim()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  return slug || fallback;
}
