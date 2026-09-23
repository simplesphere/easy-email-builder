import { Trash2 } from 'lucide-react';
import { SYSTEM_TAG_KEYS, useEditor } from '@features/editor';
import type { ConditionOp, DisplayCondition } from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import { Field, FieldHelp, Input, Section, Switch } from '@shared/ui';
import type { PaneProps } from '../model/types';

const OPS: ReadonlyArray<{ value: ConditionOp; key: string }> = [
  { value: 'eq', key: 'opEquals' },
  { value: 'ne', key: 'opNotEquals' },
  { value: 'contains', key: 'opContains' },
  { value: 'exists', key: 'opExists' },
];

const smallInput =
  'rounded-md border border-border-strong bg-card px-2 py-1.5 text-xs outline-none focus:border-ring';

export function AdvancedPane({ block, update }: PaneProps) {
  const t = useTranslations('props');
  const tm = useTranslations('mergeTags');
  const { state } = useEditor();
  const fields = [
    ...state.document.settings.customFields,
    ...SYSTEM_TAG_KEYS.map((key) => ({ key, label: tm(key) })),
  ];

  const setCondition = (index: number, patch: Partial<DisplayCondition>) =>
    update({
      conditions: block.conditions.map((cond, i) => (i === index ? { ...cond, ...patch } : cond)),
    });

  return (
    <>
      <Section title={t('mobile')}>
        <Field label={t('hideOnMobile')}>
          <div className="flex justify-end">
            <Switch
              checked={block.hideOnMobile}
              onCheckedChange={(hideOnMobile) => update({ hideOnMobile })}
              ariaLabel={t('hideOnMobile')}
            />
          </div>
        </Field>
      </Section>
      <Section title={t('displayConditions')}>
        <p className="mb-3 text-xs text-muted-foreground">{t('conditionsHelp')}</p>
        {block.conditions.map((cond, index) => (
          <div key={index} className="mb-1.5 flex items-center gap-1.5 rounded-lg bg-subtle p-2">
            <select
              aria-label={t('displayConditions')}
              className={`${smallInput} flex-1`}
              value={cond.field}
              onChange={(event) => setCondition(index, { field: event.target.value })}
            >
              {fields.map((field) => (
                <option key={field.key} value={field.key}>
                  {field.label}
                </option>
              ))}
            </select>
            <select
              aria-label={t('style')}
              className={`${smallInput} w-[100px] shrink-0`}
              value={cond.op}
              onChange={(event) => setCondition(index, { op: event.target.value as ConditionOp })}
            >
              {OPS.map((op) => (
                <option key={op.value} value={op.value}>
                  {t(op.key)}
                </option>
              ))}
            </select>
            <input
              aria-label={t('valuePlaceholder')}
              className={`${smallInput} flex-1 disabled:opacity-40`}
              placeholder={t('valuePlaceholder')}
              value={cond.value}
              disabled={cond.op === 'exists'}
              onChange={(event) => setCondition(index, { value: event.target.value })}
            />
            <button
              type="button"
              aria-label={t('remove')}
              className="rounded p-1 text-destructive hover:bg-destructive-soft"
              onClick={() => update({ conditions: block.conditions.filter((_, i) => i !== index) })}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="mt-2 w-full rounded-[10px] border border-dashed border-border-strong px-3 py-2 text-[13px] text-muted-foreground hover:border-inverse hover:text-foreground"
          onClick={() =>
            update({
              conditions: [
                ...block.conditions,
                { field: fields[0]?.key ?? 'firstName', op: 'eq', value: '' },
              ],
            })
          }
        >
          {t('addCondition')}
        </button>
      </Section>
      <Section title={t('customClass')}>
        <Input
          value={block.customClass}
          placeholder={t('customClassPlaceholder')}
          onChange={(event) => update({ customClass: event.target.value })}
        />
        <FieldHelp>{t('customClass')}</FieldHelp>
      </Section>
    </>
  );
}
