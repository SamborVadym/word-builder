import { applySettings, DEFAULT_SETTINGS, loadSettings, parseSettings, saveSettings } from '../../src/utils/settings';

describe('parseSettings', () => {
  it('keeps valid values', () => {
    expect(parseSettings({ theme: 'light', durationMinutes: 5, minWordLength: 4, animations: false, sound: false, level: 'elementary', language: 'en' })).toEqual({
      theme: 'light',
      durationMinutes: 5,
      minWordLength: 4,
      animations: false,
      sound: false,
      level: 'elementary',
      language: 'en',
    });
  });

  it('falls back to the defaults for anything invalid', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('x')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings({ theme: 'pink', durationMinutes: 7, animations: 'no', sound: 0 })).toEqual(DEFAULT_SETTINGS);
  });
});

describe('loadSettings / saveSettings', () => {
  it('defaults to dark and 3 minutes', () => {
    expect(loadSettings()).toEqual({ theme: 'dark', durationMinutes: 3, minWordLength: 3, animations: true, sound: true, level: 'intermediate', language: 'uk' });
  });

  it('round-trips through localStorage', () => {
    const settings = { theme: 'light', durationMinutes: 1, minWordLength: 5, animations: false, sound: true, level: 'beginner', language: 'en' } as const;
    saveSettings(settings);
    expect(loadSettings()).toEqual(settings);
  });

  it('turns the effects on for settings saved before they existed', () => {
    localStorage.setItem('word-builder:settings', JSON.stringify({ theme: 'light', durationMinutes: 5, minWordLength: 4 }));
    expect(loadSettings()).toEqual({ theme: 'light', durationMinutes: 5, minWordLength: 4, animations: true, sound: true, level: 'intermediate', language: 'uk' });
  });

  it('ignores corrupt stored data', () => {
    localStorage.setItem('word-builder:settings', '{oops');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('survives storage that throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
    } as unknown as Storage;
    expect(loadSettings(broken)).toEqual(DEFAULT_SETTINGS);
    expect(() => saveSettings(DEFAULT_SETTINGS, broken)).not.toThrow();
  });
});

describe('applySettings', () => {
  it('puts the theme, the animations switch and the browser bar colour on the page', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#0f172a" />';
    applySettings({ ...DEFAULT_SETTINGS, theme: 'light', animations: false });
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(document.documentElement.dataset['animations']).toBe('off');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#f8fafc');
    applySettings(DEFAULT_SETTINGS);
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#0f172a');
  });

  it('works on a page without a theme-color tag', () => {
    document.head.innerHTML = '';
    expect(() => applySettings(DEFAULT_SETTINGS)).not.toThrow();
  });
});
