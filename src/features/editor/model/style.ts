import type { CSSProperties } from 'react';
import type { BlockBase, BoxSpacing } from './types';

function spacingToCss(spacing: BoxSpacing): string {
  return `${spacing.top}px ${spacing.right}px ${spacing.bottom}px ${spacing.left}px`;
}

/**
 * Builds the inline style for a block wrapper from its spacing and background
 * so the canvas and export stay visually aligned.
 */
export function blockWrapperStyle(block: BlockBase): CSSProperties {
  const style: CSSProperties = {
    padding: spacingToCss(block.padding),
    margin: spacingToCss(block.margin),
  };
  if (block.background.mode === 'color') style.backgroundColor = block.background.color;
  if (block.background.mode === 'image' && block.background.image) {
    style.backgroundImage = `url("${block.background.image}")`;
    style.backgroundSize = block.background.size;
    style.backgroundPosition = block.background.position;
    style.backgroundRepeat = 'no-repeat';
  }
  return style;
}
