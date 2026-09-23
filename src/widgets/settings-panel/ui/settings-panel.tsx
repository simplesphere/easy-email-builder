import { X } from 'lucide-react';
import { useEditor, useEditorActions } from '@features/editor';
import type { SettingsTab } from '@features/editor';
import { cn } from '@shared/lib/cn';
import { useTranslations } from '@shared/lib/i18n';
import { ColorField, Field, IconButton, Input, Section, Tabs } from '@shared/ui';
import { BrandPane } from './brand-pane';
import { EmailPane } from './email-pane';

export function SettingsPanel() {
  const t = useTranslations('settings');
  const { state, ui, setUi, dispatch } = useEditor();
  const { setRightPanel, openDialog } = useEditorActions();
  const open = ui.rightPanel === 'settings';
  const { settings, brandKit } = state.document;

  const updateSettings = (patch: Partial<typeof settings>) =>
    dispatch({ type: 'settings/update', patch });
  const updateBrand = (patch: Partial<typeof brandKit>) =>
    dispatch({ type: 'brand/update', patch });

  return (
    <aside
      aria-hidden={!open}
      className={cn(
        'absolute top-6 right-4 bottom-6 z-[14] w-80 overflow-y-auto rounded-panel border border-border bg-card text-card-foreground shadow-panel transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]',
        open ? 'translate-x-0' : 'translate-x-[calc(100%+24px)]',
      )}
    >
      <div className="sticky top-0 z-[1] flex items-center justify-between rounded-t-panel bg-card px-5 pt-[18px] pb-3.5">
        <h2 className="text-[15px] font-semibold">{t('title')}</h2>
        <IconButton label={t('title')} onClick={() => setRightPanel('none')}>
          <X size={18} />
        </IconButton>
      </div>
      <div className="sticky top-14 z-[1] bg-card px-5">
        <Tabs<SettingsTab>
          value={ui.settingsTab}
          onChange={(settingsTab) => setUi((prev) => ({ ...prev, settingsTab }))}
          items={[
            { value: 'email', label: t('tabEmail') },
            { value: 'brand', label: t('tabBrand') },
            { value: 'layout', label: t('tabLayout') },
          ]}
        />
      </div>
      <div className="p-5">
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
    </aside>
  );
}
