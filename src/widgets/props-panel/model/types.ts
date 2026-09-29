import type { Block, BlockBase, BoxSpacing } from '@features/editor';

export type BlockUpdater = (patch: Partial<Block>) => void;

export interface PaneProps {
  block: Block;
  update: BlockUpdater;
}

export interface TypedPaneProps<T extends Block> {
  block: T;
  update: BlockUpdater;
}

export interface BoxInputsProps {
  spacing: BoxSpacing;
  label: string;
  tone: 'margin' | 'padding';
  onChange: (side: SpacingSide, value: number) => void;
}

export interface SpacingSectionProps {
  block: BlockBase;
  update: BlockUpdater;
}

export type SpacingSide = keyof BoxSpacing;

export interface AlignSegmentProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  justify?: boolean;
}

export interface NumberFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (value: number) => void;
}

export interface ColorRowProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export interface SelectRowProps {
  label: string;
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  onChange: (value: string) => void;
}
