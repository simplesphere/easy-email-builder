# Email Builder

[![CI](https://github.com/simplesphere/easy-email-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/simplesphere/easy-email-builder/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-149eca)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38bdf8)
![License MIT](https://img.shields.io/badge/license-MIT-green)

A drag-and-drop email editor for React, shipped as an npm package. Drop `<EmailBuilder />` into
any React 18+ app and get a full visual editor that exports clean, inline-styled HTML ready for any
email service provider.

![Email Builder screenshot](docs/screenshot.jpg)

## Features

- **14 block types**: columns, heading, text, button, image, video, social, menu, divider, spacer,
  raw HTML, product card, testimonial quote, footer
- **Rich text editing** inline on the canvas with a floating toolbar (bold, lists, links, colors,
  merge tags)
- **Drag and drop** from the sidebar, between blocks, and into nested columns
- **Brand kit** for colors, fonts, palette and button radius, applied to every new block
- **Merge tags** with custom subscriber fields and system tags, exported as `{{firstName}}`
- **Device preview** for desktop, tablet and mobile, plus per-block "hide on mobile"
- **Display conditions** per block for conditional rendering downstream
- **Undo / redo** with keyboard shortcuts, autosave to localStorage, saved block library
- **9 starter templates**: showcase (one of every block), welcome, newsletter, announcement, order
  confirmation, seasonal sale, event invitation, abandoned cart, feedback request
- **AI assistant** (optional, bring your own provider) to generate a whole email from a brief,
  rewrite the selected text block, or proofread every text block at once
- **Email-client-safe export**: table layout, inline styles, bulletproof buttons, Outlook ghost
  tables, stacking columns and client resets for Gmail, Outlook and Apple Mail
- **Code view**: a Design / Code toggle with formatted, syntax-coloured HTML you can edit and apply
  back to the design
- **Accessible editor**: keyboard reachable blocks and menus, visible focus, tooltips on hover and
  focus, WCAG AA contrast, reduced-motion support
- **i18n ready**: every string is overridable through a messages prop
- **Zero global CSS leakage**: styles are scoped under `.eb-root`, no Tailwind preflight shipped

## Install

Not on npm yet. Build a package file from this repo and install it locally:

```bash
git clone https://github.com/simplesphere/easy-email-builder.git
cd easy-email-builder
yarn install
yarn build
yarn pack --filename email-builder.tgz
```

Then, in your app:

```bash
yarn add /path/to/easy-email-builder/email-builder.tgz
```

Imports use the package name `@simplesphere/email-builder`, as shown below.

## Usage

```tsx
import { EmailBuilder } from '@simplesphere/email-builder';
import '@simplesphere/email-builder/style.css';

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

| Prop                | Type                             | Notes                                              |
| ------------------- | -------------------------------- | -------------------------------------------------- |
| `initialDocument`   | `Partial<EmailDocument>`         | Seed title, blocks, settings or brand kit          |
| `storageKey`        | `string \| null`                 | localStorage key. `null` disables persistence      |
| `onChange`          | `(doc) => void`                  | Debounced, fires after each edit                   |
| `onExport`          | `(html, doc) => void`            | Replaces the default file download                 |
| `onSendTest`        | `(html, doc) => void`            | Wire to your backend                               |
| `onHelp`            | `() => void`                     | Help menu item                                     |
| `messages`          | `MessageTree`                    | Override any UI copy                               |
| `logSink`           | `(level, message, meta) => void` | Receive telemetry                                  |
| `defaultTemplateId` | `string \| null`                 | Template applied to an empty canvas (`'showcase'`) |
| `ai`                | `AiProvider \| null`             | Enables the AI assistant (see below)               |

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
import { createAnthropicProvider } from '@simplesphere/email-builder/anthropic';

const ai = createAnthropicProvider({
  baseURL: 'https://your-proxy.example.com',
  model: 'claude-opus-5-5',
});
```

For the local demo, copy `.env.example` to `.env` and set `VITE_ANTHROPIC_API_KEY`.

## Keyboard shortcuts

| Keys                    | Action                   |
| ----------------------- | ------------------------ |
| `Mod+Z`                 | Undo                     |
| `Mod+Shift+Z` / `Mod+Y` | Redo                     |
| `Mod+D`                 | Duplicate selected block |
| `Delete` / `Backspace`  | Delete selected block    |
| `Escape`                | Deselect                 |

`Mod` is `Cmd` on macOS and `Ctrl` elsewhere. Shortcuts are ignored while typing in a field.

## Security

- Rich text is sanitised to a small tag and attribute allowlist before it reaches the canvas or
  the export. Pasted content is inserted as plain text.
- Link, button, image and menu URLs with script-capable schemes (`javascript:`, `data:`, ...)
  are exported as `#`. Merge tags such as `{{unsubscribeUrl}}` pass through.
- The preview renders inside a sandboxed iframe with scripts disabled.
- Custom HTML blocks and everything typed in the Code view are sanitised to an email-safe
  allowlist: scripts, frames, forms, event handlers, comments, `url()` styles and script-capable
  URLs are removed before the markup reaches the canvas or the export.
- AI output is treated as untrusted: proofreading replies are sanitised and can only update the
  text blocks that were sent.

## Development

```bash
yarn install
yarn dev          # demo at http://localhost:5173
yarn test
yarn lint
yarn build        # library to dist/
```
