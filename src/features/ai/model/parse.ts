import type { TemplateBlockSpec } from '@features/templates';
import type { AiGenerateResult, ProofreadItem } from './types';

const ALIGNS = new Set(['left', 'center', 'right']);

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function align(value: unknown): 'left' | 'center' | 'right' | undefined {
  return typeof value === 'string' && ALIGNS.has(value)
    ? (value as 'left' | 'center' | 'right')
    : undefined;
}

function toSpec(raw: unknown): TemplateBlockSpec | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  switch (item.type) {
    case 'heading':
    case 'text': {
      const html = str(item.html ?? item.text);
      if (!html) return null;
      const a = align(item.align);
      return a ? { type: item.type, html, align: a } : { type: item.type, html };
    }
    case 'button':
      return {
        type: 'button',
        text: str(item.text, 'Learn more'),
        url: str(item.url, '#'),
        align: align(item.align) ?? 'center',
      };
    case 'spacer':
      return { type: 'spacer', height: Math.min(200, Math.max(8, Number(item.height) || 24)) };
    case 'divider':
      return { type: 'divider' };
    case 'image':
      return { type: 'image', src: str(item.src), alt: str(item.alt, 'Image') };
    case 'social':
      return { type: 'social' };
    case 'menu': {
      const items = Array.isArray(item.items) ? item.items.map((i) => str(i)).filter(Boolean) : [];
      return items.length ? { type: 'menu', items } : null;
    }
    case 'product':
      return {
        type: 'product',
        title: str(item.title, 'Product'),
        description: str(item.description),
        price: str(item.price),
        buttonText: str(item.buttonText, 'Buy now'),
        url: str(item.url, '#'),
        image: str(item.image),
      };
    case 'quote':
      return {
        type: 'quote',
        text: str(item.text),
        author: str(item.author),
        role: str(item.role),
      };
    case 'footer':
      return {
        type: 'footer',
        ...(item.company ? { company: str(item.company) } : {}),
        ...(item.address ? { address: str(item.address) } : {}),
        ...(typeof item.note === 'string' ? { note: item.note } : {}),
      };
    default:
      return null;
  }
}

/**
 * Extracts the first JSON object from model output, tolerating code fences
 * and surrounding prose, and validates it into block specs.
 */
export function parseGenerateResponse(raw: string): AiGenerateResult | null {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch (error) {
    console.error('ai response was not valid json', error);
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;
  const obj = parsed as Record<string, unknown>;
  const blocks = Array.isArray(obj.blocks)
    ? obj.blocks.map(toSpec).filter((spec): spec is TemplateBlockSpec => spec !== null)
    : [];
  if (!blocks.length) return null;
  return { subject: str(obj.subject), preheader: str(obj.preheader), blocks };
}

/**
 * Reads the proofreading reply: a JSON array of corrected items. Only ids that
 * were sent are accepted, so the model cannot address other blocks.
 */
export function parseProofreadResponse(raw: string, allowedIds: ReadonlySet<string>) {
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start < 0 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch (error) {
    console.error('ai proofread response was not valid json', error);
    return null;
  }
  if (!Array.isArray(parsed)) return null;
  const items: ProofreadItem[] = [];
  for (const entry of parsed) {
    if (!entry || typeof entry !== 'object') continue;
    const { id, html } = entry as Record<string, unknown>;
    if (typeof id === 'string' && typeof html === 'string' && allowedIds.has(id)) {
      items.push({ id, html });
    }
  }
  return items;
}

/**
 * Normalises a rewrite reply: strips wrapping quotes and code fences the model
 * may add despite instructions.
 */
export function parseRewriteResponse(raw: string): string {
  return raw
    .trim()
    .replace(/^```[a-z]*\n?/i, '')
    .replace(/\n?```$/, '')
    .replace(/^["'“‘]+|["'”’]+$/g, '')
    .trim();
}
