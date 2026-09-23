import { useState } from 'react';
import { useTranslations } from '@shared/lib/i18n';
import { Button, FieldLabel, Input, Modal } from '@shared/ui';
import type { ConfirmDialogProps, PromptDialogProps } from '../model/types';

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const tc = useTranslations('common');
  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {tc('cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-secondary-foreground">{body}</p>
    </Modal>
  );
}

export function PromptDialog({
  title,
  label,
  placeholder,
  initialValue = '',
  inputType = 'text',
  onSubmit,
  onClose,
}: PromptDialogProps) {
  const tc = useTranslations('common');
  const [value, setValue] = useState(initialValue);
  const submit = () => {
    if (!value.trim()) return;
    onSubmit(value.trim());
    onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {tc('cancel')}
          </Button>
          <Button onClick={submit} disabled={!value.trim()}>
            {tc('confirm')}
          </Button>
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <FieldLabel htmlFor="prompt-input">{label}</FieldLabel>
        <Input
          id="prompt-input"
          autoFocus
          type={inputType}
          value={value}
          placeholder={placeholder}
          onChange={(event) => setValue(event.target.value)}
          className={inputType === 'color' ? 'h-12 p-1' : undefined}
        />
      </form>
    </Modal>
  );
}
