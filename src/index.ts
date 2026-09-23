import './shared/styles/index.css';

export { EmailBuilder } from './app';
export type { EmailBuilderProps } from './app';
export { renderEmailBody, renderEmailDocument } from './features/export';
export { createEmptyDocument, DEFAULT_BRAND_KIT, DEFAULT_SETTINGS } from './features/editor';
export type {
  Block,
  BlockType,
  BrandKit,
  EmailDocument,
  EmailSettings,
  SavedBlock,
} from './features/editor';
export { TEMPLATES, specsToBlocks } from './features/templates';
export type { EmailTemplate, TemplateBlockSpec } from './features/templates';
export type { AiProvider, AiContext, AiGenerateResult } from './features/ai';
export { defaultMessages } from './shared/lib/i18n';
export type { MessageTree } from './shared/lib/i18n';
export type { LogSink, LogLevel } from './shared/lib/logger';
