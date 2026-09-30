import type { HtmlToken } from './types';

const PARTS = /(<!--[\s\S]*?-->|<\/?[^>]*>?)/g;
const TAG_PARTS = /(\s+|"[^"]*"?|'[^']*'?|=|\/?>|<\/?[\w!:-]*|[^\s=>"']+)/g;

function tagTokens(tag: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  let first = true;
  for (const piece of tag.match(TAG_PARTS) ?? []) {
    if (first) {
      tokens.push({ kind: 'tag', value: piece });
      first = false;
    } else if (/^\s+$/.test(piece)) tokens.push({ kind: 'text', value: piece });
    else if (/^["']/.test(piece)) tokens.push({ kind: 'string', value: piece });
    else if (piece === '=' || /^\/?>$/.test(piece)) tokens.push({ kind: 'punct', value: piece });
    else tokens.push({ kind: 'attr', value: piece });
  }
  return tokens;
}

/**
 * Splits HTML into coloured tokens for the code editor overlay. It is a
 * forgiving lexer: half-typed tags still produce sensible output.
 */
export function highlightHtml(html: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  for (const part of html.split(PARTS)) {
    if (!part) continue;
    if (part.startsWith('<!--')) tokens.push({ kind: 'comment', value: part });
    else if (part.startsWith('<')) tokens.push(...tagTokens(part));
    else tokens.push({ kind: 'text', value: part });
  }
  return tokens;
}
