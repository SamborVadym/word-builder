import { MIN_WORD_LENGTH } from './config';
import { isPlainInflection } from './inflections';
import { canBuild } from './letters';

export type ValidationError =
  | 'too-short'
  | 'is-big-word'
  | 'bad-letters'
  | 'duplicate'
  | 'not-a-word'
  | 'inflected'
  | 'non-english'
  | 'check-failed';

export type ValidationResult = { ok: true } | { ok: false; error: ValidationError };

type ValidateArgs = {
  word: string;
  bigWord: string;
  found: readonly string[];
  dictionary: ReadonlySet<string>;
  minLength?: number;
};

/** The one place that decides whether a word counts. Pure, so a multiplayer server can reuse it. */
export const validateWord = ({ word, bigWord, found, dictionary, minLength = MIN_WORD_LENGTH }: ValidateArgs): ValidationResult => {
  if (word.length < minLength) return { ok: false, error: 'too-short' };
  if (word === bigWord) return { ok: false, error: 'is-big-word' };
  if (!canBuild(word, bigWord)) return { ok: false, error: 'bad-letters' };
  if (found.includes(word)) return { ok: false, error: 'duplicate' };
  if (!dictionary.has(word)) {
    // A plural (+s) or past tense (+ed) of a listed word is not a new word, and never goes to the online check.
    return { ok: false, error: isPlainInflection(word, dictionary) ? 'inflected' : 'not-a-word' };
  }
  return { ok: true };
};

export const errorMessage = (error: ValidationError, minLength = MIN_WORD_LENGTH): string => {
  switch (error) {
    case 'too-short':
      return `Words need at least ${minLength} letters`;
    case 'is-big-word':
      return "That's the big word itself";
    case 'bad-letters':
      return 'You can only use the letters of the big word, each as often as it appears';
    case 'duplicate':
      return 'You already found that word';
    case 'not-a-word':
      return 'Not in the dictionary';
    case 'inflected':
      return "Plurals (+s) and past tenses (+ed) don't count, only the base word";
    case 'check-failed':
      return "Couldn't check this word online, so it wasn't counted";
    case 'non-english':
      return 'English letters only (a-z). Check your keyboard layout';
  }
};
