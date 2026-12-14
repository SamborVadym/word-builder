import { useCallback, useMemo, useReducer, useState, type ChangeEvent, type FormEvent } from 'react';
import { BIG_WORDS, checkWordOnlineIfKnown } from '../data/words';
import { GAME_DURATION_SECONDS, MIN_WORD_LENGTH } from '../utils/config';
import { dailyWord, dateKey } from '../utils/daily';
import { gameReducer, initialGameState } from '../utils/game';
import { sanitizeInput } from '../utils/letters';
import type { LookupResult } from '../types/network';
import { possibleWords, totalWords } from '../utils/possible';
import { pickRandom } from '../utils/random';
import { validateWord } from '../utils/validation';
import { useCountdown } from './useCountdown';

type Options = {
  dictionary: ReadonlySet<string>;
  bigWords?: readonly string[];
  random?: () => number;
  durationSeconds?: number;
  minLength?: number;
  /** Fallback for words missing from the offline list. */
  lookup?: (word: string) => Promise<LookupResult>;
  /** Today's date, for the daily word. */
  now?: () => Date;
};

/** Solo game state. A multiplayer mode can reuse the reducer and swap where the big word and timer come from. */
export const useGame = ({
  dictionary,
  bigWords = BIG_WORDS,
  random = Math.random,
  durationSeconds = GAME_DURATION_SECONDS,
  minLength = MIN_WORD_LENGTH,
  lookup = checkWordOnlineIfKnown,
  now = () => new Date(),
}: Options) => {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(0);
  // Whether this round is the shared daily word (it counts for the streak).
  const [daily, setDaily] = useState(false);

  // Computed once per round (the big word only changes at the start).
  const possible = useMemo(() => possibleWords(state.bigWord, dictionary, state.minLength), [state.bigWord, dictionary, state.minLength]);
  const [showAll, setShowAll] = useState(false);

  const finish = useCallback(() => dispatch({ type: 'finish' }), []);
  const remaining = useCountdown(durationSeconds, state.phase === 'playing', finish);

  const begin = (bigWord: string, isDaily: boolean) => {
    setInput('');
    setShowAll(false);
    setDaily(isDaily);
    dispatch({ type: 'start', bigWord, minLength });
  };

  const start = () => begin(pickRandom(bigWords, random), false);

  /** Everyone gets the same big word on the same day (picked from the date, no server needed). */
  const startDaily = () => begin(dailyWord(dateKey(now()), bigWords), true);

  const reset = () => {
    setInput('');
    setDaily(false);
    setShowAll(false);
    dispatch({ type: 'reset' });
  };

  const toggleShowAll = () => setShowAll((value) => !value);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const cleaned = sanitizeInput(raw);
    setInput(cleaned);
    // Anything but a-z is dropped; tell the player instead of silently ignoring the key (e.g. Ukrainian layout).
    dispatch({ type: cleaned.length < raw.length ? 'badCharacters' : 'clearError' });
  };

  const verifyOnline = async (word: string, bigWord: string) => {
    setPending((count) => count + 1);
    const result = await lookup(word);
    setPending((count) => count - 1);
    dispatch(
      result === 'found'
        ? { type: 'acceptVerified', word, bigWord }
        : { type: 'reject', error: result === 'missing' ? 'not-a-word' : 'check-failed', bigWord },
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (input === '') return;
    const word = input;
    setInput('');
    const result = validateWord({ word, bigWord: state.bigWord, found: state.words,
      dictionary,
      minLength: state.minLength,
    });
    // Only a word that follows every rule but is missing from the offline list goes online; the game never waits for it.
    if (!result.ok && result.error === 'not-a-word') {
      void verifyOnline(word, state.bigWord);
      return;
    }
    dispatch({ type: 'submit', word, dictionary });
  };

  return {
    phase: state.phase,
    bigWord: state.bigWord,
    daily,
    minLength: state.minLength,
    words: state.words,
    error: state.error,
    input,
    remaining,
    checking: pending > 0,
    possible,
    possibleCount: possible.length,
    total: totalWords(possible, state.words),
    showAll,
    toggleShowAll,
    start,
    startDaily,
    reset,
    handleChange,
    handleSubmit,
  };
};
