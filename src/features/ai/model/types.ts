import type { TemplateBlockSpec } from '@features/templates';

export interface AiContext {
  brandName: string;
  fromName: string;
  subject: string;
  customFields: string[];
}

export interface AiGenerateRequest {
  kind: 'generate';
  prompt: string;
  context: AiContext;
}

export interface AiRewriteRequest {
  kind: 'rewrite';
  instruction: string;
  text: string;
  blockType: 'heading' | 'text';
  context: AiContext;
}

export type AiRequest = AiGenerateRequest | AiRewriteRequest;

/**
 * Host-supplied bridge to a language model. `complete` receives a system
 * prompt and a user prompt and returns the raw assistant text.
 */
export interface AiProvider {
  complete: (input: { system: string; prompt: string; maxTokens: number }) => Promise<string>;
}

export interface AiGenerateResult {
  subject: string;
  preheader: string;
  blocks: TemplateBlockSpec[];
}

export interface ProofreadItem {
  id: string;
  html: string;
}

export type RewritePreset = 'improve' | 'shorten' | 'expand' | 'friendly' | 'formal' | 'fixGrammar';
