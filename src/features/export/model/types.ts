import type { Block, BlockBase } from '@features/editor';

export interface RenderContext {
  /** Pixel width available to the block list, used for Outlook image and column widths. */
  width: number;
  /** Emit `<!--eb:block id-->` comments so edited source can be mapped back to blocks. */
  markers: boolean;
}

export interface DocumentRenderOptions {
  markers?: boolean;
}

export type MarkerKind = 'block' | 'col';

export interface MarkerNode {
  kind: MarkerKind;
  id: string;
  start: number;
  end: number;
  children: MarkerNode[];
}

export interface ParsedSource {
  nodes: MarkerNode[];
  loose: string[];
}

export interface ResolveScope {
  source: string;
  previous: Block[];
  seen: Set<string>;
  baseline: Map<string, string>;
}

export type WrapperPatch = Partial<Pick<BlockBase, 'padding' | 'margin' | 'background'>>;
