export type HtmlTokenKind = 'comment' | 'tag' | 'attr' | 'string' | 'punct' | 'text';

export interface HtmlToken {
  kind: HtmlTokenKind;
  value: string;
}

export interface FormatFrame {
  name: string;
  hasBlockChild: boolean;
}
