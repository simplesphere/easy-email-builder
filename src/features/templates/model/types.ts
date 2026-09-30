import type { Align } from '@features/editor';

export interface TextSpecStyle {
  align?: Align;
  color?: string;
  fontSize?: number;
}

export type TemplateBlockSpec =
  | ({ type: 'heading'; html: string } & TextSpecStyle)
  | ({ type: 'text'; html: string } & TextSpecStyle)
  | { type: 'spacer'; height: number }
  | {
      type: 'button';
      text: string;
      url: string;
      align: Align;
      background?: string;
      color?: string;
    }
  | { type: 'divider' }
  | { type: 'image'; src: string; alt: string; link?: string; width?: number; radius?: number }
  | { type: 'video'; url: string; thumbnail: string }
  | { type: 'html'; code: string }
  | { type: 'social' }
  | { type: 'menu'; items: string[] }
  | {
      type: 'product';
      title: string;
      description: string;
      price: string;
      buttonText: string;
      url: string;
      image?: string;
    }
  | { type: 'quote'; text: string; author: string; role: string }
  | { type: 'footer'; company?: string; address?: string; note?: string }
  | {
      type: 'container';
      columns: TemplateBlockSpec[][];
      widths?: number[];
      background?: string;
      padding?: number;
    };

export interface EmailTemplate {
  id: string;
  titleKey: string;
  descKey: string;
  blocks: TemplateBlockSpec[];
}
