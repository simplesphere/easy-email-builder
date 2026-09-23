import { FONT_OPTIONS } from '@shared/config/fonts';
import { useTranslations } from '@shared/lib/i18n';
import { ColorField, Field, Input, Section, Select } from '@shared/ui';
import type { BrandPaneProps } from '../model/types';

export function BrandPane({ brand, updateBrand, onEditSwatch }: BrandPaneProps) {
  const t = useTranslations('settings');
  const colorRow = (
    label: string,
    key: keyof Pick<typeof brand, 'primaryColor' | 'textColor' | 'headingColor' | 'linkColor'>,
  ) => (
    <Field label={label}>
      <ColorField
        value={brand[key]}
        ariaLabel={label}
        onChange={(value) => updateBrand({ [key]: value })}
      />
    </Field>
  );

  return (
    <>
      <Section title={t('colors')}>
        {colorRow(t('primary'), 'primaryColor')}
        {colorRow(t('bodyText'), 'textColor')}
        {colorRow(t('heading'), 'headingColor')}
        {colorRow(t('link'), 'linkColor')}
        <Field label={t('palette')} stacked>
          <div className="grid grid-cols-8 gap-1.5">
            {brand.palette.map((color, index) => (
              <button
                key={index}
                type="button"
                aria-label={`${t('palette')} ${color}`}
                title={color}
                className="aspect-square rounded-lg border border-border transition-transform hover:scale-[1.08] hover:border-ring"
                style={{ background: color }}
                onClick={() => onEditSwatch(index)}
              />
            ))}
          </div>
        </Field>
      </Section>
      <Section title={t('typography')}>
        <Field label={t('bodyFont')}>
          <Select
            aria-label={t('bodyFont')}
            value={brand.bodyFont}
            options={FONT_OPTIONS}
            onValueChange={(bodyFont) => updateBrand({ bodyFont })}
          />
        </Field>
        <Field label={t('headingFont')}>
          <Select
            aria-label={t('headingFont')}
            value={brand.headingFont}
            options={FONT_OPTIONS}
            onValueChange={(headingFont) => updateBrand({ headingFont })}
          />
        </Field>
        <Field label={t('bodySize')}>
          <Input
            type="number"
            min={10}
            max={24}
            aria-label={t('bodySize')}
            value={brand.bodySize}
            onChange={(event) => updateBrand({ bodySize: Number(event.target.value) || 14 })}
          />
        </Field>
        <Field label={t('headingSize')}>
          <Input
            type="number"
            min={16}
            max={60}
            aria-label={t('headingSize')}
            value={brand.headingSize}
            onChange={(event) => updateBrand({ headingSize: Number(event.target.value) || 28 })}
          />
        </Field>
      </Section>
      <Section title={t('buttons')}>
        <Field label={t('borderRadius')}>
          <Input
            type="number"
            min={0}
            max={40}
            aria-label={t('borderRadius')}
            value={brand.buttonRadius}
            onChange={(event) => updateBrand({ buttonRadius: Number(event.target.value) || 0 })}
          />
        </Field>
      </Section>
    </>
  );
}
