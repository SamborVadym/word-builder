import type { EnglishLevel } from '../types/learner';

/** In order, lowest first. */
export const LEVELS: readonly { value: EnglishLevel; label: string }[] = [
  { value: 'beginner', label: 'Beginner (A1)' },
  { value: 'elementary', label: 'Elementary (A2)' },
  { value: 'pre-intermediate', label: 'Pre-intermediate (B1-)' },
  { value: 'intermediate', label: 'Intermediate (B1)' },
  { value: 'upper-intermediate', label: 'Upper-intermediate (B2)' },
  { value: 'advanced', label: 'Advanced (C1-C2)' },
];

/** Players who haven't chosen see definitions, as before. */
export const DEFAULT_LEVEL: EnglishLevel = 'intermediate';

export const parseLevel = (raw: unknown): EnglishLevel => LEVELS.find(({ value }) => value === raw)?.value ?? DEFAULT_LEVEL;

const LAST_TRANSLATED_LEVEL: EnglishLevel = 'pre-intermediate';

/** At pre-intermediate and below the "?" shows a Ukrainian translation instead of an English definition, so people learn. */
export const wantsTranslation = (level: EnglishLevel): boolean =>
  LEVELS.findIndex(({ value }) => value === level) <= LEVELS.findIndex(({ value }) => value === LAST_TRANSLATED_LEVEL);
