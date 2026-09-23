import { createContext, useCallback, useContext, useMemo } from 'react';
import { en } from './messages.en';
import type {
  I18nContextValue,
  I18nProviderProps,
  MessageTree,
  TranslationValues,
  Translator,
} from './types';

const I18nContext = createContext<I18nContextValue>({ locale: 'en', messages: en });

function deepMerge(base: MessageTree, override: MessageTree): MessageTree {
  const result: MessageTree = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const existing = result[key];
    if (typeof value === 'object' && typeof existing === 'object') {
      result[key] = deepMerge(existing, value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

function resolve(tree: MessageTree, path: string): string | undefined {
  let node: string | MessageTree | undefined = tree;
  for (const segment of path.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = node[segment];
  }
  return typeof node === 'string' ? node : undefined;
}

function interpolate(template: string, values?: TranslationValues): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name];
    return value === undefined ? match : String(value);
  });
}

/**
 * Supplies translated copy to the whole builder. Host apps can override any
 * subset of messages; missing keys fall back to the bundled English strings.
 */
export function I18nProvider({ locale = 'en', messages, children }: I18nProviderProps) {
  const value = useMemo<I18nContextValue>(
    () => ({ locale, messages: messages ? deepMerge(en, messages) : en }),
    [locale, messages],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Returns a translator scoped to a namespace, mirroring the next-intl API so
 * components read `t('key')` instead of hardcoding copy.
 */
export function useTranslations(namespace: string): Translator {
  const { messages } = useContext(I18nContext);
  return useCallback(
    (key, values) => {
      const full = `${namespace}.${key}`;
      const found = resolve(messages, full);
      return interpolate(found ?? full, values);
    },
    [messages, namespace],
  );
}

export { en as defaultMessages };
export type { MessageTree, TranslationValues, Translator } from './types';
