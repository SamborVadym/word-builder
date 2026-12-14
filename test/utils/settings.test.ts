import { DEFAULT_SETTINGS, loadSettings, parseSettings, saveSettings } from '../../src/utils/settings';

describe('parseSettings', () => {
  it('keeps valid values', () => {
    expect(parseSettings({ theme: 'light', durationMinutes: 5, minWordLength: 4, animations: false, sound: false })).toEqual({
      theme: 'light',
      durationMinutes: 5,
      minWordLength: 4,
      animations: false,
      sound: false,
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
    expect(loadSettings()).toEqual({ theme: 'dark', durationMinutes: 3, minWordLength: 3, animations: true, sound: true });
  });

  it('round-trips through sessionStorage', () => {
    const settings = { theme: 'light', durationMinutes: 1, minWordLength: 5, animations: false, sound: true } as const;
    saveSettings(settings);
    expect(loadSettings()).toEqual(settings);
  });

  it('turns the effects on for settings saved before they existed', () => {
    sessionStorage.setItem('word-builder:settings', JSON.stringify({ theme: 'light', durationMinutes: 5, minWordLength: 4 }));
    expect(loadSettings()).toEqual({ theme: 'light', durationMinutes: 5, minWordLength: 4, animations: true, sound: true });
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
