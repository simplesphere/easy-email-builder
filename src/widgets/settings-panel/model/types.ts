import type { BrandKit, EmailSettings } from '@features/editor';

export interface SettingsPaneProps {
  settings: EmailSettings;
  updateSettings: (patch: Partial<EmailSettings>) => void;
}

export interface BrandPaneProps {
  brand: BrandKit;
  updateBrand: (patch: Partial<BrandKit>) => void;
  onEditSwatch: (index: number) => void;
}
