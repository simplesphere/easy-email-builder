import { Trash2 } from 'lucide-react';
import type { CustomField } from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import { Field, FieldHelp, Input, Section } from '@shared/ui';
import type { SettingsPaneProps } from '../model/types';

export function EmailPane({ settings, updateSettings }: SettingsPaneProps) {
  const t = useTranslations('settings');
  const tc = useTranslations('common');

  const setField = (index: number, patch: Partial<CustomField>) =>
    updateSettings({
      customFields: settings.customFields.map((field, i) =>
        i === index ? { ...field, ...patch } : field,
      ),
    });

  return (
    <>
      <Section title={t('from')}>
        <Field label={t('name')} stacked>
          <Input
            value={settings.fromName}
            onChange={(event) => updateSettings({ fromName: event.target.value })}
          />
        </Field>
        <Field label={t('email')} stacked>
          <Input
            type="email"
            value={settings.fromEmail}
            onChange={(event) => updateSettings({ fromEmail: event.target.value })}
          />
        </Field>
      </Section>
      <Section title={t('subject')}>
        <Field label={t('subjectLine')} stacked>
          <Input
            value={settings.subject}
            placeholder={t('subjectPlaceholder')}
            onChange={(event) => updateSettings({ subject: event.target.value })}
          />
        </Field>
        <Field label={t('preheader')} stacked help={t('preheaderHelp')}>
          <Input
            value={settings.preheader}
            placeholder={t('preheaderPlaceholder')}
            onChange={(event) => updateSettings({ preheader: event.target.value })}
          />
        </Field>
      </Section>
      <Section title={t('customFields')}>
        <p className="mb-3 text-xs text-muted-foreground">{t('customFieldsHelp')}</p>
        {settings.customFields.map((field, index) => (
          <div key={index} className="mb-2 flex items-center gap-2">
            <Input
              aria-label={t('fieldLabel')}
              placeholder={t('fieldLabel')}
              value={field.label}
              onChange={(event) => setField(index, { label: event.target.value })}
            />
            <Input
              aria-label={t('fieldKey')}
              className="font-mono"
              placeholder={t('fieldKey')}
              value={field.key}
              onChange={(event) =>
                setField(index, { key: event.target.value.replace(/[^a-zA-Z0-9_]/g, '') })
              }
            />
            <button
              type="button"
              aria-label={tc('remove')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-subtle-foreground hover:bg-destructive-soft hover:text-destructive"
              onClick={() =>
                updateSettings({
                  customFields: settings.customFields.filter((_, i) => i !== index),
                })
              }
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="w-full rounded-[10px] border border-dashed border-border-strong px-3 py-2 text-[13px] text-muted-foreground hover:border-inverse hover:text-foreground"
          onClick={() =>
            updateSettings({ customFields: [...settings.customFields, { key: '', label: '' }] })
          }
        >
          {t('addField')}
        </button>
        <FieldHelp>{t('customFieldsHelp')}</FieldHelp>
      </Section>
    </>
  );
}
