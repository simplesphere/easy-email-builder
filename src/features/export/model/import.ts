import { cloneBlock, createHtml, findBlock } from '@features/editor';
import type { Block, BoxSpacing, ContainerBlock } from '@features/editor';
import { normalizeHtml } from '@shared/lib/code';
import {
  chipMergeTags,
  normalizeLinkUrl,
  safeUrl,
  sanitizeEmailHtml,
  sanitizeRichHtml,
} from '@shared/lib/html';
import { BODY_END, BODY_START } from './document';
import type { MarkerNode, ParsedSource, ResolveScope, WrapperPatch } from './types';

const MARKER = /<!--(?:eb:(block|col) ([\w-]+)|\/eb)-->/g;
const ALIGNS = new Set(['left', 'center', 'right', 'justify']);

/**
 * Builds the marker tree for a source string. Text that sits between
 * top-level markers is kept as loose markup so pasted HTML is not lost.
 */
function parseMarkers(source: string): ParsedSource {
  const root: MarkerNode = { kind: 'block', id: '', start: 0, end: source.length, children: [] };
  const stack: MarkerNode[] = [root];
  const loose: string[] = [];
  let cursor = 0;
  for (const match of source.matchAll(MARKER)) {
    const index = match.index ?? 0;
    if (stack.length === 1) loose.push(source.slice(cursor, index));
    if (match[1]) {
      const node: MarkerNode = {
        kind: match[1] as MarkerNode['kind'],
        id: match[2]!,
        start: index + match[0].length,
        end: index + match[0].length,
        children: [],
      };
      stack[stack.length - 1]!.children.push(node);
      stack.push(node);
    } else if (stack.length > 1) {
      stack.pop()!.end = index;
    }
    cursor = index + match[0].length;
  }
  if (stack.length === 1) loose.push(source.slice(cursor));
  return { nodes: root.children, loose };
}

function collectSegments(source: string, nodes: MarkerNode[], into: Map<string, string>) {
  for (const node of nodes) {
    into.set(node.id, source.slice(node.start, node.end));
    collectSegments(source, node.children, into);
  }
  return into;
}

function styleValue(el: HTMLElement, property: string): string | null {
  const match = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, 'i').exec(
    el.getAttribute('style') ?? '',
  );
  return match ? match[1]!.trim() : null;
}

function fragment(html: string): HTMLElement {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  return doc.body;
}

function readSpacing(value: string, fallback: BoxSpacing): BoxSpacing {
  const parts = value
    .trim()
    .split(/\s+/)
    .map((part) => Number.parseFloat(part));
  if (!parts.length || parts.some(Number.isNaN)) return fallback;
  const [top, right = top, bottom = top, left = right] = parts as [
    number,
    number?,
    number?,
    number?,
  ];
  return { top, right, bottom, left };
}

function readWrapper(root: HTMLElement, block: Block): WrapperPatch {
  const pad = root.querySelector<HTMLElement>('td.eb-p');
  const margin = root.querySelector<HTMLElement>('td.eb-m');
  const patch: WrapperPatch = {
    margin: margin ? readSpacing(margin.style.padding, block.margin) : block.margin,
  };
  if (pad) {
    patch.padding = readSpacing(pad.style.padding, block.padding);
    const color = pad.getAttribute('bgcolor');
    patch.background = color
      ? { ...block.background, mode: 'color', color }
      : block.background.mode === 'color'
        ? { ...block.background, mode: 'none' }
        : block.background;
  }
  return patch;
}

function readLeaf(block: Block, root: HTMLElement): Block | null {
  switch (block.type) {
    case 'heading':
    case 'text': {
      const el = root.querySelector<HTMLElement>('.eb-text');
      if (!el) return null;
      const size = Number.parseFloat(styleValue(el, 'font-size') ?? '');
      const align = styleValue(el, 'text-align');
      return {
        ...block,
        html: chipMergeTags(sanitizeRichHtml(el.innerHTML)),
        align: align && ALIGNS.has(align) ? (align as typeof block.align) : block.align,
        color: styleValue(el, 'color') ?? block.color,
        fontSize: Number.isFinite(size) && size > 0 ? size : block.fontSize,
      };
    }
    case 'button': {
      const link = root.querySelector<HTMLAnchorElement>('a.eb-button');
      if (!link) return null;
      const cell = link.closest('td');
      return {
        ...block,
        text: link.textContent?.trim() ?? block.text,
        url: normalizeLinkUrl(link.getAttribute('href') ?? '#'),
        backgroundColor: cell?.getAttribute('bgcolor') ?? block.backgroundColor,
      };
    }
    case 'image': {
      const img = root.querySelector<HTMLImageElement>('img.eb-image');
      if (!img) return null;
      const src = img.getAttribute('src') ?? '';
      return {
        ...block,
        src: /^(https?:|cid:|\{\{)/i.test(src.trim()) ? src.trim() : '',
        alt: img.getAttribute('alt') ?? '',
        link: safeUrl(img.closest('a')?.getAttribute('href') ?? ''),
      };
    }
    case 'spacer': {
      const cell = root.querySelector('td.eb-p td[height]');
      const height = Number(cell?.getAttribute('height'));
      return Number.isFinite(height) && height > 0 ? { ...block, height } : null;
    }
    case 'menu': {
      const links = Array.from(root.querySelectorAll('td.eb-p a'));
      if (!links.length) return null;
      return {
        ...block,
        items: links.map((link) => ({
          text: link.textContent?.trim() ?? '',
          url: safeUrl(link.getAttribute('href') ?? '#'),
        })),
      };
    }
    default:
      return null;
  }
}

/**
 * Resolves one marked segment back into a block. Unchanged markup keeps the
 * original block untouched; recognised edits update the block's fields; any
 * other change becomes a sanitized HTML block so nothing the author typed is
 * silently dropped.
 */
function resolveNode(scope: ResolveScope, node: MarkerNode): Block | null {
  if (node.kind !== 'block') return null;
  const segment = scope.source.slice(node.start, node.end);
  const original = findBlock(scope.previous, node.id);
  const unique = (block: Block) => {
    if (scope.seen.has(block.id)) return cloneBlock(block);
    scope.seen.add(block.id);
    return block;
  };
  if (!original) {
    const html = sanitizeEmailHtml(segment.replace(MARKER, '')).trim();
    return html ? createHtml(html) : null;
  }
  if (original.type === 'container') {
    return unique(resolveContainer(scope, node, original));
  }
  const baseline = scope.baseline.get(node.id);
  if (baseline !== undefined && normalizeHtml(segment) === normalizeHtml(baseline)) {
    return unique(original);
  }
  const root = fragment(segment);
  const leaf = readLeaf(original, root);
  if (leaf) return unique({ ...leaf, ...readWrapper(root, original) } as Block);
  return createHtml(sanitizeEmailHtml(segment));
}

function resolveContainer(
  scope: ResolveScope,
  node: MarkerNode,
  original: ContainerBlock,
): ContainerBlock {
  const columns = original.columns.map((column) => {
    const columnNode = node.children.find(
      (child) => child.kind === 'col' && child.id === column.id,
    );
    if (!columnNode) return column;
    const blocks = columnNode.children
      .map((child) => resolveNode(scope, child))
      .filter((block): block is Block => block !== null);
    return { ...column, blocks };
  });
  const shell = scope.source
    .slice(node.start, node.end)
    .replace(/<div class="eb-cols"[\s\S]*$/, '');
  const root = fragment(shell);
  return { ...original, ...readWrapper(root, original), columns };
}

function bodyOf(source: string): string {
  const start = source.indexOf(BODY_START);
  const end = source.indexOf(BODY_END);
  if (start >= 0 && end > start) return source.slice(start + BODY_START.length, end);
  if (!/<body[\s>]/i.test(source)) return source;
  return new DOMParser().parseFromString(source, 'text/html').body.innerHTML;
}

/**
 * Maps edited email source back onto the block model. Blocks are matched by
 * the `eb:block` markers the code view emits and compared with the source the
 * editor started from; anything outside a marker is sanitized and kept as an
 * HTML block. Returns `null` without a DOM.
 */
export function importEmailHtml(
  source: string,
  baselineSource: string,
  previous: Block[],
): Block[] | null {
  if (typeof DOMParser === 'undefined') return null;
  const body = bodyOf(source);
  const baselineBody = bodyOf(baselineSource);
  const scope: ResolveScope = {
    source: body,
    previous,
    seen: new Set(),
    baseline: collectSegments(baselineBody, parseMarkers(baselineBody).nodes, new Map()),
  };
  const { nodes, loose } = parseMarkers(body);
  const blocks: Block[] = [];
  nodes.forEach((node, index) => {
    const before = sanitizeEmailHtml(loose[index] ?? '').trim();
    if (before) blocks.push(createHtml(before));
    const block = resolveNode(scope, node);
    if (block) blocks.push(block);
  });
  const after = sanitizeEmailHtml(loose[nodes.length] ?? '').trim();
  if (after) blocks.push(createHtml(after));
  return blocks;
}
