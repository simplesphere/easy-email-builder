export { AiProviderProvider, useAiProvider } from './model/context';
export {
  collectTextBlocks,
  contextFromDocument,
  generateEmail,
  presetInstruction,
  proofreadEmail,
  rewriteText,
} from './model/run';
export { parseGenerateResponse, parseRewriteResponse } from './model/parse';
export type * from './model/types';
