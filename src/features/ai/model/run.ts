import type { Block, EmailDocument } from '@features/editor';
import { chipMergeTags, htmlToText, sanitizeRichHtml, stripMergeTagChips } from '@shared/lib/html';
import { logger } from '@shared/lib/logger';
import { parseGenerateResponse, parseProofreadResponse, parseRewriteResponse } from './parse';
import {
  REWRITE_INSTRUCTIONS,
  buildGenerateSystemPrompt,
  buildProofreadSystemPrompt,
  buildRewriteSystemPrompt,
} from './prompts';
import type {
  AiContext,
  AiGenerateResult,
  AiProvider,
  ProofreadItem,
  RewritePreset,
} from './types';

const GENERATE_MAX_TOKENS = 4000;
const REWRITE_MAX_TOKENS = 1500;
const PROOFREAD_MAX_TOKENS = 8000;

export function contextFromDocument(document: EmailDocument): AiContext {
  return {
    brandName: document.settings.fromName,
    fromName: document.settings.fromName,
    subject: document.settings.subject,
    customFields: document.settings.customFields.map((field) => field.key).filter(Boolean),
  };
}

export async function generateEmail(
  provider: AiProvider,
  prompt: string,
  context: AiContext,
): Promise<AiGenerateResult | null> {
  const raw = await provider.complete({
    system: buildGenerateSystemPrompt(context),
    prompt,
    maxTokens: GENERATE_MAX_TOKENS,
  });
  const result = parseGenerateResponse(raw);
  if (!result) logger.warn('ai generate returned unparseable output', { raw });
  return result;
}

export async function rewriteText(
  provider: AiProvider,
  input: {
    html: string;
    blockType: 'heading' | 'text';
    instruction: string;
    context: AiContext;
  },
): Promise<string> {
  const text = htmlToText(input.html);
  const raw = await provider.complete({
    system: buildRewriteSystemPrompt(input.context, input.blockType),
    prompt: `Instruction: ${input.instruction}\n\nText:\n${text}`,
    maxTokens: REWRITE_MAX_TOKENS,
  });
  return parseRewriteResponse(raw);
}

/**
 * Collects every heading and text block, including those inside columns.
 */
export function collectTextBlocks(blocks: Block[]): ProofreadItem[] {
  return blocks.flatMap((block) => {
    if (block.type === 'container') {
      return block.columns.flatMap((column) => collectTextBlocks(column.blocks));
    }
    if (block.type !== 'heading' && block.type !== 'text') return [];
    return htmlToText(block.html).trim() ? [{ id: block.id, html: block.html }] : [];
  });
}

/**
 * Spell and grammar check for the whole email in one request. Replies are
 * sanitized with the rich-text allowlist before they reach the document, so a
 * model cannot introduce scripts, handlers or unsafe links.
 */
export async function proofreadEmail(
  provider: AiProvider,
  items: ProofreadItem[],
): Promise<ProofreadItem[] | null> {
  if (!items.length) return [];
  const payload = items.map((item) => ({ id: item.id, html: stripMergeTagChips(item.html) }));
  const raw = await provider.complete({
    system: buildProofreadSystemPrompt(),
    prompt: JSON.stringify(payload),
    maxTokens: PROOFREAD_MAX_TOKENS,
  });
  const result = parseProofreadResponse(raw, new Set(items.map((item) => item.id)));
  if (!result) {
    logger.warn('ai proofread returned unparseable output', { raw });
    return null;
  }
  const before = new Map(payload.map((item) => [item.id, item.html]));
  return result
    .filter((item) => item.html.trim() && item.html !== before.get(item.id))
    .map((item) => ({ id: item.id, html: chipMergeTags(sanitizeRichHtml(item.html)) }));
}

export function presetInstruction(preset: RewritePreset): string {
  return REWRITE_INSTRUCTIONS[preset];
}
