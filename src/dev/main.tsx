import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { EmailBuilder } from '@/index';
import { createAnthropicProvider } from '@/anthropic';

const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined;
const ai = apiKey ? createAnthropicProvider({ apiKey }) : null;

const container = document.getElementById('root');
if (container) {
  document.documentElement.style.height = '100%';
  document.body.style.margin = '0';
  document.body.style.height = '100%';
  container.style.height = '100vh';
  createRoot(container).render(
    <StrictMode>
      <EmailBuilder ai={ai} />
    </StrictMode>,
  );
}
