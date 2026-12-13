import { MIN_WORD_LENGTH } from './config';
import { validateWord, type ValidationError } from './validation';

export type Phase = 'idle' | 'playing' | 'finished';

export type GameState = {
  phase: Phase;
  bigWord: string;
  /** Shortest word that counts this round (a setting). */
  minLength: number;
  /** Accepted words, newest first. */
  words: string[];
  error: ValidationError | null;
};

export type GameAction =
  | { type: 'start'; bigWord: string; minLength?: number }
  | { type: 'submit'; word: string; dictionary: ReadonlySet<string> }
  | { type: 'acceptVerified'; word: string; bigWord: string }
  | { type: 'reject'; error: ValidationError; bigWord: string }
  | { type: 'badCharacters' }
  | { type: 'clearError' }
  | { type: 'finish' }
  | { type: 'reset' };

export const initialGameState: GameState = { phase: 'idle', bigWord: '', minLength: MIN_WORD_LENGTH, words: [], error: null };

export const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'start':
      return {
        phase: 'playing',
        bigWord: action.bigWord,
        minLength: action.minLength ?? MIN_WORD_LENGTH,
        words: [],
        error: null,
      };
    case 'submit': {
      if (state.phase !== 'playing') return state;
      const result = validateWord({
        word: action.word,
        bigWord: state.bigWord,
        found: state.words,
        dictionary: action.dictionary,
        minLength: state.minLength,
      });
      if (!result.ok) return { ...state, error: result.error };
      return { ...state, words: [action.word, ...state.words], error: null };
    }
    case 'acceptVerified': {
      // The word was confirmed by the online dictionary; every other rule still applies.
      if (state.phase !== 'playing' || state.bigWord !== action.bigWord) return state;
      const result = validateWord({
        word: action.word,
        bigWord: state.bigWord,
        found: state.words,
        dictionary: new Set([action.word]),
        minLength: state.minLength,
      });
      if (!result.ok) return { ...state, error: result.error };
      return { ...state, words: [action.word, ...state.words], error: null };
    }
    case 'reject':
      if (state.phase !== 'playing' || state.bigWord !== action.bigWord) return state;
      return { ...state, error: action.error };
    case 'badCharacters':
      return state.phase === 'playing' ? { ...state, error: 'non-english' } : state;
    case 'clearError':
      return state.error === null ? state : { ...state, error: null };
    case 'finish':
      return state.phase === 'playing' ? { ...state, phase: 'finished', error: null } : state;
    case 'reset':
      return initialGameState;
  }
};

export const longestWord = (words: readonly string[]): string | null =>
  words.reduce<string | null>((best, word) => (best === null || word.length > best.length ? word : best), null);

/** Longest first, then alphabetical. */
export const sortForResults = (words: readonly string[]): string[] =>
  [...words].sort((a, b) => b.length - a.length || a.localeCompare(b));
