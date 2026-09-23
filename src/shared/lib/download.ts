/**
 * Triggers a browser download of a text blob under the given filename.
 */
export function downloadTextFile(content: string, filename: string, mime = 'text/html'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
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
