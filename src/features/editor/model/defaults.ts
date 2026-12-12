import type { BrandKit, EmailDocument, EmailSettings } from './types';

export const DEFAULT_SETTINGS: EmailSettings = {
  fromName: 'Acme Co',
  fromEmail: 'hello@acme.com',
  subject: '',
  preheader: '',
  width: 600,
  bgColor: '#ffffff',
  pageBg: '#f1f5f9',
  customFields: [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'email', label: 'Email' },
    { key: 'company', label: 'Company' },
  ],
};

export const DEFAULT_BRAND_KIT: BrandKit = {
  primaryColor: '#1f3a5f',
  secondaryColor: '#0f6e6e',
  textColor: '#1f2937',
  headingColor: '#0f172a',
  linkColor: '#1f3a5f',
  bodyFont: 'Inter, sans-serif',
  headingFont: 'Inter, sans-serif',
  headingSize: 28,
  bodySize: 14,
  buttonRadius: 8,
  // Every dark swatch passes WCAG AA (>= 4.5:1) against white and the sand swatch.
  palette: [
    '#1f3a5f',
    '#0f6e6e',
    '#2f6b3a',
    '#8a5a00',
    '#b23a2e',
    '#6b3e75',
    '#3f4a56',
    '#1c1c1c',
    '#f3ede3',
    '#ffffff',
  ],
};

export const SYSTEM_TAG_KEYS = [
  'currentDate',
  'currentYear',
  'unsubscribeUrl',
  'viewInBrowserUrl',
] as const;

export const COLUMN_PRESETS: ReadonlyArray<{ key: string; cols: number[] }> = [
  { key: 'preset1', cols: [100] },
  { key: 'preset2', cols: [50, 50] },
  { key: 'preset3', cols: [33.33, 33.33, 33.34] },
  { key: 'preset4', cols: [25, 25, 25, 25] },
  { key: 'preset33_67', cols: [33, 67] },
  { key: 'preset67_33', cols: [67, 33] },
  { key: 'preset25_75', cols: [25, 75] },
  { key: 'preset75_25', cols: [75, 25] },
];

export const DEFAULT_VIDEO_THUMB = 'https://placehold.co/640x360/334155/fff?text=Video';

export const SPACER_MIN = 8;
export const SPACER_MAX = 200;

/**
 * Builds a complete document from partial (possibly persisted or consumer
 * supplied) data, falling back to defaults for anything malformed.
 */
export function createEmptyDocument(overrides: Partial<EmailDocument> = {}): EmailDocument {
  return {
    title: 'Untitled Email',
    blocks: [],
    settings: { ...DEFAULT_SETTINGS, ...overrides.settings },
    brandKit: { ...DEFAULT_BRAND_KIT, ...overrides.brandKit },
    ...(typeof overrides.title === 'string' ? { title: overrides.title } : {}),
    ...(Array.isArray(overrides.blocks) ? { blocks: overrides.blocks } : {}),
  };
}
