import type { Align } from '@features/editor';

export type TemplateBlockSpec =
  | { type: 'heading'; html: string; align?: Align }
  | { type: 'text'; html: string; align?: Align }
  | { type: 'spacer'; height: number }
  | { type: 'button'; text: string; url: string; align: Align }
  | { type: 'divider' }
  | { type: 'image'; src: string; alt: string; link?: string }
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
  | { type: 'footer'; company?: string; address?: string; note?: string };

export interface EmailTemplate {
  id: string;
  titleKey: string;
  descKey: string;
  blocks: TemplateBlockSpec[];
}
