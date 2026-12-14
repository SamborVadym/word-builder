import type { Settings } from '../types/settings';
import { persistentStorage } from './storage';

export const DURATION_OPTIONS = [1, 3, 5] as const;
export const MIN_LENGTH_OPTIONS = [3, 4, 5] as const;
export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  durationMinutes: 3,
  minWordLength: 3,
  animations: true,
  sound: true,
};

const KEY = 'word-builder:settings';

/** Keeps only valid values, so a hand-edited or old stored value can't break the game. */
export const parseSettings = (raw: unknown): Settings => {
  const value = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const theme = value['theme'] === 'light' || value['theme'] === 'dark' ? value['theme'] : DEFAULT_SETTINGS.theme;
  const minutes = value['durationMinutes'];
  const durationMinutes = DURATION_OPTIONS.find((option) => option === minutes) ?? DEFAULT_SETTINGS.durationMinutes;
  const minWordLength =
    MIN_LENGTH_OPTIONS.find((option) => option === value['minWordLength']) ?? DEFAULT_SETTINGS.minWordLength;
  const animations = typeof value['animations'] === 'boolean' ? value['animations'] : DEFAULT_SETTINGS.animations;
  const sound = typeof value['sound'] === 'boolean' ? value['sound'] : DEFAULT_SETTINGS.sound;
  return { theme, durationMinutes, minWordLength, animations, sound };
};

export const loadSettings = (storage: Storage = persistentStorage()): Settings => {
  try {
    return parseSettings(JSON.parse(storage.getItem(KEY) ?? 'null'));
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: Settings, storage: Storage = persistentStorage()): void => {
  try {
    storage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage full or blocked: the settings just won't survive a reload.
  }
};
