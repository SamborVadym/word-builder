export type Theme = 'dark' | 'light';
export type Settings = {
  theme: Theme;
  durationMinutes: number;
  minWordLength: number;
  /** Shake the input when a word is rejected. */
  animations: boolean;
  /** Short sounds for an accepted word, a rejected word and time's up. */
  sound: boolean;
};
