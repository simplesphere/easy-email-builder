import { DEFAULT_BRAND_KIT, createEmptyDocument } from '@features/editor';
import { parseGenerateResponse, parseRewriteResponse } from '../model/parse';
import { contextFromDocument, generateEmail, rewriteText } from '../model/run';
import type { AiProvider } from '../model/types';

describe('parseGenerateResponse', () => {
  it('extracts json from fenced prose and validates blocks', () => {
    const raw = `Here you go:\n\`\`\`json\n{"subject":"Hi","preheader":"P","blocks":[{"type":"heading","html":"Hello"},{"type":"bogus"},{"type":"button","text":"Go","url":"#","align":"center"},{"type":"spacer","height":9999},{"type":"footer"}]}\n\`\`\``;
    const result = parseGenerateResponse(raw);
    expect(result).not.toBeNull();
    expect(result!.subject).toBe('Hi');
    expect(result!.blocks).toHaveLength(4);
    expect(result!.blocks[2]).toEqual({ type: 'spacer', height: 200 });
  });

  it('returns null when there are no usable blocks', () => {
    expect(parseGenerateResponse('{"blocks":[]}')).toBeNull();
    expect(parseGenerateResponse('not json')).toBeNull();
  });
});

describe('parseRewriteResponse', () => {
  it('strips quotes and fences', () => {
    expect(parseRewriteResponse('"Hello there"')).toBe('Hello there');
    expect(parseRewriteResponse('```\nHello\n```')).toBe('Hello');
  });
});

describe('run helpers', () => {
  const provider = (reply: string): AiProvider & { calls: unknown[] } => {
    const calls: unknown[] = [];
    return {
      calls,
      complete: async (input) => {
        calls.push(input);
        return reply;
      },
    };
  };

  it('builds context from the document', () => {
    const doc = createEmptyDocument({
      settings: { ...createEmptyDocument().settings, subject: 'S' },
    });
    const context = contextFromDocument(doc);
    expect(context.subject).toBe('S');
    expect(context.customFields).toContain('firstName');
  });

  it('generateEmail sends the schema prompt and parses the reply', async () => {
    const p = provider('{"subject":"x","preheader":"","blocks":[{"type":"text","html":"Body"}]}');
    const result = await generateEmail(
      p,
      'Launch email',
      contextFromDocument(createEmptyDocument()),
    );
    expect(result?.blocks[0]).toEqual({ type: 'text', html: 'Body' });
    const call = p.calls[0] as { system: string; prompt: string };
    expect(call.system).toContain('Return ONLY a JSON object');
    expect(call.prompt).toBe('Launch email');
  });

  it('rewriteText flattens html and returns plain text', async () => {
    const p = provider('Shorter copy.');
    const text = await rewriteText(p, {
      html: '<b>Long</b> copy here',
      blockType: 'text',
      instruction: 'shorten',
      context: contextFromDocument(createEmptyDocument()),
    });
    expect(text).toBe('Shorter copy.');
    const call = p.calls[0] as { prompt: string };
    expect(call.prompt).toContain('Long copy here');
    expect(call.prompt).not.toContain('<b>');
  });

  it('brand kit is available for spec conversion', () => {
    expect(DEFAULT_BRAND_KIT.primaryColor).toMatch(/^#/);
  });
});
