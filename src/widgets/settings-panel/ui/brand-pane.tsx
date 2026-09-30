import { FONT_OPTIONS } from '@shared/config/fonts';
import { useTranslations } from '@shared/lib/i18n';
import { ColorField, Field, Input, Section, Select } from '@shared/ui';
import type { BrandPaneProps } from '../model/types';

export function BrandPane({ brand, updateBrand, onEditSwatch }: BrandPaneProps) {
  const t = useTranslations('settings');
  const colorRow = (
    label: string,
    key: keyof Pick<
      typeof brand,
      'primaryColor' | 'secondaryColor' | 'textColor' | 'headingColor' | 'linkColor'
    >,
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
        {colorRow(t('secondary'), 'secondaryColor')}
        {colorRow(t('bodyText'), 'textColor')}
        {colorRow(t('heading'), 'headingColor')}
        {colorRow(t('link'), 'linkColor')}
        <Field label={t('palette')} stacked>
          <div className="grid grid-cols-10 gap-1">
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
        <div className="mb-4 rounded-lg border border-border bg-subtle p-4">
          <p
            className="mb-1 leading-tight font-bold"
            style={{
              fontFamily: brand.headingFont,
              fontSize: brand.headingSize,
              color: brand.headingColor,
            }}
          >
            {t('previewHeading')}
          </p>
          <p
            className="leading-normal"
            style={{ fontFamily: brand.bodyFont, fontSize: brand.bodySize, color: brand.textColor }}
          >
            {t('previewBody')}{' '}
            <span className="underline" style={{ color: brand.linkColor }}>
              {t('previewLink')}
            </span>
          </p>
        </div>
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
            suffix="px"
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
            suffix="px"
            aria-label={t('headingSize')}
            value={brand.headingSize}
            onChange={(event) => updateBrand({ headingSize: Number(event.target.value) || 28 })}
          />
        </Field>
      </Section>
      <Section title={t('buttons')}>
        <div className="mb-4 flex justify-center rounded-lg border border-border bg-subtle p-4">
          <span
            className="px-6 py-2.5 text-sm font-semibold text-primary-foreground"
            style={{
              background: brand.primaryColor,
              borderRadius: brand.buttonRadius,
              fontFamily: brand.bodyFont,
            }}
          >
            {t('previewButton')}
          </span>
        </div>
        <Field label={t('borderRadius')}>
          <Input
            type="number"
            min={0}
            max={40}
            suffix="px"
            aria-label={t('borderRadius')}
            value={brand.buttonRadius}
            onChange={(event) => updateBrand({ buttonRadius: Number(event.target.value) || 0 })}
          />
        </Field>
      </Section>
    </>
  );
}
