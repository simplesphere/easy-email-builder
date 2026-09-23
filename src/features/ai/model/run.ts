import type { EmailDocument } from '@features/editor';
import { htmlToText } from '@shared/lib/html';
import { logger } from '@shared/lib/logger';
import { parseGenerateResponse, parseRewriteResponse } from './parse';
import {
  REWRITE_INSTRUCTIONS,
  buildGenerateSystemPrompt,
  buildRewriteSystemPrompt,
} from './prompts';
import type { AiContext, AiGenerateResult, AiProvider, RewritePreset } from './types';

const GENERATE_MAX_TOKENS = 4000;
const REWRITE_MAX_TOKENS = 1500;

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

export function presetInstruction(preset: RewritePreset): string {
  return REWRITE_INSTRUCTIONS[preset];
}
