import type { TemplateBlockSpec } from './types';

const DARK = '#0f172a';
const MUTED_BG = '#f8fafc';
const ON_DARK = '#cbd5e1';

export function photo(seed: string, width = 1200, height = 600): string {
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

/**
 * Brand wordmark on the left, navigation on the right.
 */
export function header(items: string[] = ['Shop', 'Journal', 'Support']): TemplateBlockSpec {
  return {
    type: 'container',
    widths: [40, 60],
    columns: [[{ type: 'heading', html: 'ACME', fontSize: 20 }], [{ type: 'menu', items }]],
  };
}

/**
 * Full-bleed dark band with a headline, supporting copy and a call to action.
 */
export function darkHero(input: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
}): TemplateBlockSpec {
  return {
    type: 'container',
    widths: [100],
    background: DARK,
    padding: 32,
    columns: [
      [
        { type: 'text', html: input.eyebrow, align: 'center', color: '#fb923c', fontSize: 12 },
        { type: 'heading', html: input.title, align: 'center', color: '#ffffff', fontSize: 34 },
        { type: 'text', html: input.body, align: 'center', color: ON_DARK, fontSize: 15 },
        { type: 'spacer', height: 12 },
        { type: 'button', text: input.cta, url: '#', align: 'center' },
      ],
    ],
  };
}

export function sectionTitle(title: string, body?: string): TemplateBlockSpec[] {
  return [
    { type: 'heading', html: title, align: 'center', fontSize: 22 },
    ...(body ? [{ type: 'text' as const, html: body, align: 'center' as const }] : []),
  ];
}

/**
 * Row of feature cards, each with an image, a title and a short description.
 */
export function featureRow(
  items: ReadonlyArray<{ seed: string; title: string; body: string }>,
): TemplateBlockSpec {
  return {
    type: 'container',
    columns: items.map((item) => [
      { type: 'image', src: photo(item.seed, 400, 300), alt: item.title, radius: 10 },
      { type: 'heading', html: item.title, fontSize: 16 },
      { type: 'text', html: item.body, fontSize: 13 },
    ]),
  };
}

/**
 * Image on one side, copy and a link button on the other.
 */
export function splitFeature(input: {
  seed: string;
  title: string;
  body: string;
  cta: string;
  imageRight?: boolean;
}): TemplateBlockSpec {
  const image: TemplateBlockSpec[] = [
    { type: 'image', src: photo(input.seed, 600, 480), alt: input.title, radius: 12 },
  ];
  const copy: TemplateBlockSpec[] = [
    { type: 'heading', html: input.title, fontSize: 20 },
    { type: 'text', html: input.body },
    { type: 'button', text: input.cta, url: '#', align: 'left' },
  ];
  return {
    type: 'container',
    widths: [50, 50],
    columns: input.imageRight ? [copy, image] : [image, copy],
  };
}

/**
 * Soft grey call-out card used for help, referral or survey prompts.
 */
export function calloutCard(input: {
  title: string;
  body: string;
  cta: string;
}): TemplateBlockSpec {
  return {
    type: 'container',
    widths: [100],
    background: MUTED_BG,
    padding: 24,
    columns: [
      [
        { type: 'heading', html: input.title, align: 'center', fontSize: 18 },
        { type: 'text', html: input.body, align: 'center' },
        { type: 'button', text: input.cta, url: '#', align: 'center' },
      ],
    ],
  };
}

/**
 * Label and value pairs laid out as a two column summary table.
 */
export function summaryRows(rows: ReadonlyArray<[string, string]>): TemplateBlockSpec {
  return {
    type: 'container',
    widths: [60, 40],
    background: MUTED_BG,
    padding: 20,
    columns: [
      rows.map(([label]) => ({ type: 'text' as const, html: label, fontSize: 14 })),
      rows.map(([, value]) => ({
        type: 'text' as const,
        html: value,
        align: 'right' as const,
        fontSize: 14,
      })),
    ],
  };
}

export function signOff(): TemplateBlockSpec[] {
  return [{ type: 'divider' }, { type: 'social' }, { type: 'footer' }];
}
