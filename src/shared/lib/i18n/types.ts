export type MessageTree = { [key: string]: string | MessageTree };

export type TranslationValues = Record<string, string | number>;

export type Translator = (key: string, values?: TranslationValues) => string;

export interface I18nContextValue {
  locale: string;
  messages: MessageTree;
}

export interface I18nProviderProps {
  locale?: string;
  messages?: MessageTree;
  children: React.ReactNode;
}
