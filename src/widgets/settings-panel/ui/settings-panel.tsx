import { useEditor, useEditorActions } from '@features/editor';
import type { SettingsTab } from '@features/editor';
import { useTranslations } from '@shared/lib/i18n';
import { ColorField, Field, Input, Section, Tabs } from '@shared/ui';
import { BrandPane } from './brand-pane';
import { EmailPane } from './email-pane';

export function SettingsPanel() {
  const t = useTranslations('settings');
  const { state, ui, setUi, dispatch } = useEditor();
  const { openDialog } = useEditorActions();
  const { settings, brandKit } = state.document;

  const updateSettings = (patch: Partial<typeof settings>) =>
    dispatch({ type: 'settings/update', patch });
  const updateBrand = (patch: Partial<typeof brandKit>) =>
    dispatch({ type: 'brand/update', patch });

  return (
    <>
      <div className="sticky top-0 z-[1] rounded-t-panel bg-card">
        <Tabs<SettingsTab>
          className="px-3"
          value={ui.settingsTab}
          onChange={(settingsTab) => setUi((prev) => ({ ...prev, settingsTab }))}
          items={[
            { value: 'email', label: t('tabEmail') },
            { value: 'brand', label: t('tabBrand') },
            { value: 'layout', label: t('tabLayout') },
          ]}
        />
        <h2 className="border-b border-border px-5 py-3 text-[13px] font-semibold">{t('title')}</h2>
      </div>
      <div>
        {ui.settingsTab === 'email' && (
          <EmailPane settings={settings} updateSettings={updateSettings} />
        )}
        {ui.settingsTab === 'brand' && (
          <BrandPane
            brand={brandKit}
            updateBrand={updateBrand}
            onEditSwatch={(index) => openDialog({ name: 'palette', index })}
          />
        )}
        {ui.settingsTab === 'layout' && (
          <Section title={t('container')}>
            <Field label={t('width')}>
              <Input
                type="number"
                suffix="px"
                min={320}
                max={900}
                aria-label={t('width')}
                value={settings.width}
                onChange={(event) => updateSettings({ width: Number(event.target.value) || 600 })}
              />
            </Field>
            <Field label={t('emailBackground')}>
              <ColorField
                value={settings.bgColor}
                ariaLabel={t('emailBackground')}
                onChange={(bgColor) => updateSettings({ bgColor })}
              />
            </Field>
            <Field label={t('pageBackground')}>
              <ColorField
                value={settings.pageBg}
                ariaLabel={t('pageBackground')}
                onChange={(pageBg) => updateSettings({ pageBg })}
              />
            </Field>
          </Section>
        )}
      </div>
    </>
  );
}
