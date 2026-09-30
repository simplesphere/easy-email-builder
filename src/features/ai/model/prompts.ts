import type { AiContext, RewritePreset } from './types';

const BLOCK_SCHEMA = `Return ONLY a JSON object, no prose and no code fences, shaped as:
{
  "subject": string,
  "preheader": string,
  "blocks": Array<
    | { "type": "heading", "html": string, "align"?: "left" | "center" | "right" }
    | { "type": "text", "html": string, "align"?: "left" | "center" | "right" }
    | { "type": "button", "text": string, "url": string, "align": "left" | "center" | "right" }
    | { "type": "spacer", "height": number }
    | { "type": "divider" }
    | { "type": "image", "src": string, "alt": string }
    | { "type": "social" }
    | { "type": "menu", "items": string[] }
    | { "type": "product", "title": string, "description": string, "price": string, "buttonText": string, "url": string }
    | { "type": "quote", "text": string, "author": string, "role": string }
    | { "type": "footer", "company"?: string, "address"?: string, "note"?: string }
  >
}
Rules: "html" fields are plain text (no HTML tags). Personalise with merge tags written literally as {{firstName}} or another listed field. Use "#" for unknown URLs and leave image src empty unless a real URL is known. Aim for 4 to 9 blocks and end with a footer.`;

function describeContext(context: AiContext): string {
  const fields = context.customFields.length ? context.customFields.join(', ') : 'firstName';
  return [
    `Brand: ${context.brandName || 'the sender'}`,
    context.fromName ? `Sender name: ${context.fromName}` : '',
    context.subject ? `Current subject line: ${context.subject}` : '',
    `Available merge tag fields: ${fields}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildGenerateSystemPrompt(context: AiContext): string {
  return `You write marketing and transactional emails as structured block layouts for an email builder.\n${describeContext(context)}\n\n${BLOCK_SCHEMA}`;
}

export function buildRewriteSystemPrompt(context: AiContext, blockType: string): string {
  return `You edit copy inside an email builder. The text you receive is a single ${blockType} block. Return ONLY the rewritten text as plain text. Keep any {{mergeTag}} tokens exactly as written. Do not add quotes, labels, markdown or explanations.\n${describeContext(context)}`;
}

export function buildProofreadSystemPrompt(): string {
  return `You proofread the text blocks of an email. You receive a JSON array of { "id": string, "html": string }. Fix spelling, grammar and punctuation only. Do not change meaning, tone, wording choices that are already correct, HTML tags, attributes, links or {{mergeTag}} tokens. Return ONLY a JSON array with the same ids and the corrected "html", no prose and no code fences. Omit items that need no change.`;
}

export const REWRITE_INSTRUCTIONS: Record<RewritePreset, string> = {
  improve: 'Improve clarity and flow while keeping the meaning and approximate length.',
  shorten: 'Make it roughly half as long while keeping the key message.',
  expand: 'Expand it with one or two more sentences of supporting detail.',
  friendly: 'Rewrite in a warmer, friendlier, conversational tone.',
  formal: 'Rewrite in a more formal, professional tone.',
  fixGrammar: 'Fix spelling, grammar and punctuation only. Change nothing else.',
};
