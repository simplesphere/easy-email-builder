# Email Builder

Drag-and-drop email editor for React. 14 block types (including product cards, testimonials and
footers), columns, brand kit, merge tags, device preview, undo/redo, saved blocks, 8 starter
templates, an optional AI assistant, and clean inline-styled HTML export.

## Install

```bash
yarn add @anoop/email-builder
```

## Usage

```tsx
import { EmailBuilder } from '@anoop/email-builder';
import '@anoop/email-builder/style.css';

export function Page() {
  return (
    <div style={{ height: '100vh' }}>
      <EmailBuilder
        storageKey="my-app:email"
        onChange={(doc) => console.log(doc)}
        onExport={(html) => upload(html)}
        onSendTest={(html, doc) => api.sendTest(doc.settings, html)}
      />
    </div>
  );
}
```

### Props

| Prop                | Type                             | Notes                                             |
| ------------------- | -------------------------------- | ------------------------------------------------- |
| `initialDocument`   | `Partial<EmailDocument>`         | Seed title, blocks, settings or brand kit         |
| `storageKey`        | `string \| null`                 | localStorage key. `null` disables persistence     |
| `onChange`          | `(doc) => void`                  | Debounced, fires after each edit                  |
| `onExport`          | `(html, doc) => void`            | Replaces the default file download                |
| `onSendTest`        | `(html, doc) => void`            | Wire to your backend                              |
| `onHelp`            | `() => void`                     | Help menu item                                    |
| `messages`          | `MessageTree`                    | Override any UI copy                              |
| `logSink`           | `(level, message, meta) => void` | Receive telemetry                                 |
| `defaultTemplateId` | `string \| null`                 | Template applied to an empty canvas (`'welcome'`) |
| `ai`                | `AiProvider \| null`             | Enables the AI assistant (see below)              |

## AI assistant

The assistant can generate a whole email from a brief or rewrite the selected heading/text block
(improve, shorten, expand, change tone, fix grammar, or a custom instruction). It is off unless you
pass an `ai` provider. A provider is a single function:

```ts
interface AiProvider {
  complete(input: { system: string; prompt: string; maxTokens: number }): Promise<string>;
}
```

Point it at your own backend so API keys never reach the browser:

```tsx
const ai: AiProvider = {
  complete: (input) =>
    fetch('/api/ai', { method: 'POST', body: JSON.stringify(input) }).then((r) => r.text()),
};
<EmailBuilder ai={ai} />;
```

A ready-made Anthropic adapter ships as a separate entry (requires `@anthropic-ai/sdk`):

```tsx
import { createAnthropicProvider } from '@anoop/email-builder/anthropic';

const ai = createAnthropicProvider({
  baseURL: 'https://your-proxy.example.com',
  model: 'claude-opus-5',
});
```

For the local demo, copy `.env.example` to `.env` and set `VITE_ANTHROPIC_API_KEY`.

## Development

```bash
yarn install
yarn dev          # demo at http://localhost:5173
yarn test
yarn lint
yarn build        # library to dist/
```
