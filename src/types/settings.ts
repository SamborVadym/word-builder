import type { Language } from './i18n';
import type { EnglishLevel } from './learner';

export type Theme = 'dark' | 'light';
export type Settings = {
  theme: Theme;
  durationMinutes: number;
  minWordLength: number;
  /** Shake the input when a word is rejected. */
  animations: boolean;
  /** Short sounds for an accepted word, a rejected word and time's up. */
  sound: boolean;
  /** At pre-intermediate and below, "?" shows a Ukrainian translation. Moves to the profile once there is registration. */
  level: EnglishLevel;
  /** The interface language. */
  language: Language;
};
