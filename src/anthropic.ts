import Anthropic from '@anthropic-ai/sdk';
import type { AiProvider } from './features/ai';

export interface AnthropicProviderOptions {
  apiKey?: string;
  model?: string;
  baseURL?: string;
  effort?: 'low' | 'medium' | 'high';
  client?: Anthropic;
}

/**
 * Builds an `AiProvider` backed by the Anthropic Messages API. Intended for
 * server-side proxies or trusted internal tools; shipping an API key to the
 * browser exposes it, so prefer `baseURL` pointed at your own proxy.
 */
export function createAnthropicProvider(options: AnthropicProviderOptions = {}): AiProvider {
  const client =
    options.client ??
    new Anthropic({
      apiKey: options.apiKey,
      baseURL: options.baseURL,
      dangerouslyAllowBrowser: true,
    });
  const model = options.model ?? 'claude-opus-5-5';
  const effort = options.effort ?? 'low';

  return {
    complete: async ({ system, prompt, maxTokens }) => {
      const response = await client.messages.create({
        model,
        max_tokens: maxTokens,
        system,
        output_config: { effort },
        messages: [{ role: 'user', content: prompt }],
      });
      if (response.stop_reason === 'refusal') {
        throw new Error('The model declined this request.');
      }
      return response.content
        .filter((block): block is Anthropic.TextBlock => block.type === 'text')
        .map((block) => block.text)
        .join('');
    },
  };
}
