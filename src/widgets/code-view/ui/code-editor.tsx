import { memo, useMemo } from 'react';
import { highlightHtml } from '@shared/lib/code';
import type { HtmlTokenKind } from '@shared/lib/code';
import type { CodeEditorProps, CodeLineProps } from '../model/types';

const TOKEN_CLASS: Record<HtmlTokenKind, string> = {
  comment: 'text-code-comment italic',
  tag: 'text-code-tag',
  attr: 'text-code-attr',
  string: 'text-code-string',
  punct: 'text-code-tag',
  text: 'text-code-foreground',
};

const CodeLine = memo(function CodeLine({ text }: CodeLineProps) {
  return (
    <div className="h-5">
      {highlightHtml(text).map((token, index) => (
        <span key={index} className={TOKEN_CLASS[token.kind]}>
          {token.value}
        </span>
      ))}
    </div>
  );
});

/**
 * Plain textarea with a syntax-coloured mirror underneath. The textarea keeps
 * native editing, selection, undo and screen reader support; its own text is
 * transparent so the coloured copy shows through. Lines are highlighted one
 * at a time and memoised, so typing only re-renders the line being edited.
 * Tab keeps moving focus so keyboard users are never trapped.
 */
export function CodeEditor({ value, onChange, label, readOnly, describedBy }: CodeEditorProps) {
  const lines = useMemo(() => value.split('\n'), [value]);
  const gutter = useMemo(() => lines.map((_line, index) => index + 1).join('\n'), [lines]);

  return (
    <div className="flex min-h-0 flex-1 overflow-auto bg-code font-mono text-[12.5px] leading-5 [scrollbar-color:var(--color-code-muted)_transparent]">
      <pre
        aria-hidden
        className="sticky left-0 z-[1] m-0 shrink-0 border-r border-code-line bg-code py-3 pr-3 pl-4 text-right font-mono text-code-muted select-none"
      >
        {gutter}
      </pre>
      <div className="relative min-w-max flex-1">
        <div aria-hidden className="px-4 py-3 whitespace-pre">
          {lines.map((line, index) => (
            <CodeLine key={index} text={line} />
          ))}
        </div>
        <textarea
          aria-label={label}
          aria-describedby={describedBy}
          value={value}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 h-full w-full resize-none overflow-hidden bg-transparent px-4 py-3 whitespace-pre text-transparent caret-code-foreground outline-none selection:bg-code-tag/30"
        />
      </div>
    </div>
  );
}
