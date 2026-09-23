import { createContext, useContext } from 'react';
import type { AiProvider } from './types';

const AiProviderContext = createContext<AiProvider | null>(null);

export function AiProviderProvider({
  provider,
  children,
}: {
  provider: AiProvider | null | undefined;
  children: React.ReactNode;
}) {
  return (
    <AiProviderContext.Provider value={provider ?? null}>{children}</AiProviderContext.Provider>
  );
}

export function useAiProvider(): AiProvider | null {
  return useContext(AiProviderContext);
}
