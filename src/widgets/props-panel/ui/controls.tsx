import { AlignCenter, AlignJustify, AlignLeft, AlignRight } from 'lucide-react';
import { useTranslations } from '@shared/lib/i18n';
import { ColorField, Field, Input, Segmented, Select } from '@shared/ui';
import type { SegmentedOption } from '@shared/ui';
import type { Align, TextAlign } from '@features/editor';
import type {
  AlignSegmentProps,
  ColorRowProps,
  NumberFieldProps,
  SelectRowProps,
} from '../model/types';

export function NumberRow({ label, value, min, max, suffix, onChange }: NumberFieldProps) {
  return (
    <Field label={label}>
      <Input
        type="number"
        min={min}
        max={max}
        value={value}
        suffix={suffix}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
      />
    </Field>
  );
}

export function ColorRow({ label, value, onChange }: ColorRowProps) {
  return (
    <Field label={label}>
      <ColorField value={value} onChange={onChange} ariaLabel={label} />
    </Field>
  );
}

export function SelectRow({ label, value, options, onChange }: SelectRowProps) {
  return (
    <Field label={label}>
      <Select aria-label={label} value={value} options={options} onValueChange={onChange} />
    </Field>
  );
}

export function AlignSegment<T extends Align | TextAlign>({
  value,
  onChange,
  justify = false,
}: AlignSegmentProps<T>) {
  const t = useTranslations('props');
  const options: SegmentedOption<T>[] = [
    { value: 'left' as T, label: t('alignLeft'), icon: <AlignLeft size={14} /> },
    { value: 'center' as T, label: t('alignCenter'), icon: <AlignCenter size={14} /> },
    { value: 'right' as T, label: t('alignRight'), icon: <AlignRight size={14} /> },
  ];
  if (justify) {
    options.push({
      value: 'justify' as T,
      label: t('alignJustify'),
      icon: <AlignJustify size={14} />,
    });
  }
  return (
    <Field label={t('alignment')} stacked>
      <Segmented value={value} options={options} onChange={onChange} ariaLabel={t('alignment')} />
    </Field>
  );
}
