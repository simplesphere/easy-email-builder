import { useLayoutEffect, useRef } from 'react';
import { useEditor } from '@features/editor';
import { cn } from '@shared/lib/cn';
import { sanitizeRichHtml } from '@shared/lib/html';
import type { RichTextProps } from '../model/types';

/**
 * Inline contentEditable editor for heading and text blocks. The DOM stays the
 * source of truth while focused; the model is updated on every input with a
 * single undo checkpoint recorded at the start of each editing session.
 * External HTML is sanitised before it touches the live DOM and pastes are
 * inserted as plain text so foreign markup never reaches the email.
 */
export function RichText({ block }: RichTextProps) {
  const { dispatch, editableRef } = useEditor();
  const ref = useRef<HTMLElement>(null);
  const checkpointed = useRef(false);
  const Tag = block.type === 'heading' ? 'h2' : 'div';

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && el.innerHTML !== block.html) el.innerHTML = sanitizeRichHtml(block.html);
  }, [block.html]);

  return (
    <Tag
      ref={ref as never}
      className={cn(
        'eb-rich-text cursor-text outline-none',
        block.type === 'heading' ? 'leading-[1.3] font-bold' : 'leading-relaxed',
      )}
      style={{
        color: block.color,
        fontFamily: block.fontFamily,
        fontSize: block.fontSize,
        textAlign: block.align,
      }}
      contentEditable
      suppressContentEditableWarning
      data-editable
      onFocus={(event) => {
        editableRef.current = event.currentTarget;
        checkpointed.current = false;
      }}
      onPaste={(event) => {
        event.preventDefault();
        document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
      }}
      onInput={(event) => {
        if (!checkpointed.current) {
          dispatch({ type: 'history/checkpoint' });
          checkpointed.current = true;
        }
        dispatch({
          type: 'blocks/update',
          id: block.id,
          patch: { html: event.currentTarget.innerHTML },
          skipHistory: true,
        });
      }}
    />
  );
}
