/**
 * Generates a short unique id, using the Web Crypto API when available so
 * ids stay unique across sessions and pasted documents.
 */
export function createId(prefix = 'blk'): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${random}`;
}
