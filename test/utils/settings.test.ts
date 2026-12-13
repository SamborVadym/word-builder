import { DEFAULT_SETTINGS, loadSettings, parseSettings, saveSettings } from '../../src/utils/settings';

describe('parseSettings', () => {
  it('keeps valid values', () => {
    expect(parseSettings({ theme: 'light', durationMinutes: 5, minWordLength: 4 })).toEqual({
      theme: 'light',
      durationMinutes: 5,
      minWordLength: 4,
    });
  });

  it('falls back to the defaults for anything invalid', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('x')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings({ theme: 'pink', durationMinutes: 7 })).toEqual(DEFAULT_SETTINGS);
  });
});

describe('loadSettings / saveSettings', () => {
  it('defaults to dark and 3 minutes', () => {
    expect(loadSettings()).toEqual({ theme: 'dark', durationMinutes: 3, minWordLength: 3 });
  });

  it('round-trips through sessionStorage', () => {
    saveSettings({ theme: 'light', durationMinutes: 1, minWordLength: 5 });
    expect(loadSettings()).toEqual({ theme: 'light', durationMinutes: 1, minWordLength: 5 });
  });

  it('ignores corrupt stored data', () => {
    sessionStorage.setItem('word-builder:settings', '{oops');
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
