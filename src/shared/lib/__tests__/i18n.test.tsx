import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { I18nProvider, useTranslations } from '../i18n';

describe('useTranslations', () => {
  it('resolves namespaced keys and interpolates values', () => {
    const { result } = renderHook(() => useTranslations('toasts'));
    expect(result.current('blockSaved', { name: 'Hero' })).toBe('Saved "Hero"');
  });

  it('falls back to the full key when missing', () => {
    const { result } = renderHook(() => useTranslations('nope'));
    expect(result.current('missing')).toBe('nope.missing');
  });

  it('merges host overrides over defaults', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <I18nProvider messages={{ common: { cancel: 'Abort' } }}>{children}</I18nProvider>
    );
    const { result } = renderHook(() => useTranslations('common'), { wrapper });
    expect(result.current('cancel')).toBe('Abort');
    expect(result.current('close')).toBe('Close');
  });
});
