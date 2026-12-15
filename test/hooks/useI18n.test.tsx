import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LanguageContext, useI18n } from '../../src/hooks/useI18n';
import type { Language } from '../../src/types/i18n';

const wrap = (language: Language) => ({ children }: { children: ReactNode }) => (
  <LanguageContext value={language}>{children}</LanguageContext>
);

describe('useI18n', () => {
  it('is English where nothing provides a language', () => {
    const { result } = renderHook(() => useI18n());
    expect(result.current.language).toBe('en');
    expect(result.current.t('start.start')).toBe('Start');
  });

  it('translates into the provided language', () => {
    const { result } = renderHook(() => useI18n(), { wrapper: wrap('uk') });
    expect(result.current.t('start.start')).toBe('Старт');
    expect(result.current.t('unit.days', { count: 3 })).toBe('дні');
  });
});
