import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { BIG_WORDS, checkWordOnlineIfKnown } from '../data/words';
import { GAME_DURATION_SECONDS, MIN_WORD_LENGTH } from '../utils/config';
import { dailyWord, dateKey } from '../utils/daily';
import { feedbackFor } from '../utils/feedback';
import { gameReducer, initialGameState } from '../utils/game';
import { keepPicked, sanitizeInput, tapTile } from '../utils/letters';
import type { FeedbackKind } from '../types/feedback';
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
  /** Called when a word is accepted or rejected and when time runs out (for sounds and animations). */
  onFeedback?: (kind: FeedbackKind) => void;
};

type Entry = { input: string; picked: number[] };

const EMPTY_ENTRY: Entry = { input: '', picked: [] };

/** Solo game state. A multiplayer mode can reuse the reducer and swap where the big word and timer come from. */
export const useGame = ({
  dictionary,
  bigWords = BIG_WORDS,
  random = Math.random,
  durationSeconds = GAME_DURATION_SECONDS,
  minLength = MIN_WORD_LENGTH,
  lookup = checkWordOnlineIfKnown,
  now = () => new Date(),
  onFeedback,
}: Options) => {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const previousState = useRef(state);

  useEffect(() => {
    const kind = feedbackFor(previousState.current, state);
    previousState.current = state;
    if (kind !== null) onFeedback?.(kind);
  }, [state, onFeedback]);
  // What the player is building. `picked` holds the tapped tiles, by index, so the tapped tile (not just the first one
  // with that letter) shows as used. Updated as one value, so quick taps never read a stale input.
  const [entry, setEntry] = useState<Entry>(EMPTY_ENTRY);
  const { input, picked } = entry;
  const [pending, setPending] = useState(0);
  // Whether this round is the shared daily word (it counts for the streak).
  const [daily, setDaily] = useState(false);

  // Computed once per round (the big word only changes at the start).
  const possible = useMemo(() => possibleWords(state.bigWord, dictionary, state.minLength), [state.bigWord, dictionary, state.minLength]);
  const [showAll, setShowAll] = useState(false);
  // "End game" pauses the clock and asks before finishing early, so a stray tap doesn't end the round.
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const [endedEarly, setEndedEarly] = useState(false);

  const finish = useCallback(() => dispatch({ type: 'finish' }), []);
  const remaining = useCountdown(durationSeconds, state.phase === 'playing', finish, confirmingEnd);

  const updateInput = (change: (input: string) => string) =>
    setEntry((current) => {
      const next = change(current.input);
      return { input: next, picked: keepPicked(state.bigWord, next, current.picked) };
    });

  const begin = (bigWord: string, isDaily: boolean) => {
    setEntry(EMPTY_ENTRY);
    setShowAll(false);
    setConfirmingEnd(false);
    setEndedEarly(false);
    setDaily(isDaily);
    dispatch({ type: 'start', bigWord, minLength });
  };

  const start = () => begin(pickRandom(bigWords, random), false);

  /** Everyone gets the same big word on the same day (picked from the date, no server needed). */
  const startDaily = () => begin(dailyWord(dateKey(now()), bigWords), true);

  const reset = () => {
    setEntry(EMPTY_ENTRY);
    setDaily(false);
    setShowAll(false);
    setConfirmingEnd(false);
    setEndedEarly(false);
    dispatch({ type: 'reset' });
  };

  const toggleShowAll = () => setShowAll((value) => !value);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const cleaned = sanitizeInput(raw);
    updateInput(() => cleaned);
    // Anything but a-z is dropped; tell the player instead of silently ignoring the key (e.g. Ukrainian layout).
    dispatch({ type: cleaned.length < raw.length ? 'badCharacters' : 'clearError' });
  };

  /** Tap a letter tile to add its letter (for touch screens); a used tile does nothing. */
  const tap = (index: number) => {
    setEntry((current) => tapTile(state.bigWord, current.input, current.picked, index) ?? current);
    dispatch({ type: 'clearError' });
  };

  const backspace = () => updateInput((value) => value.slice(0, -1));

  const clear = () => updateInput(() => '');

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
    setEntry(EMPTY_ENTRY);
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
    picked,
    remaining,
    checking: pending > 0,
    possible,
    possibleCount: possible.length,
    total: totalWords(possible, state.words),
    showAll,
    toggleShowAll,
    confirmingEnd,
    endedEarly,
    askEnd: () => setConfirmingEnd(true),
    cancelEnd: () => setConfirmingEnd(false),
    /** Finishes the round now; it counts like a round that ran out of time. */
    endNow: () => {
      setConfirmingEnd(false);
      setEndedEarly(true);
      finish();
    },
    start,
    startDaily,
    reset,
    handleChange,
    handleSubmit,
    tap,
    backspace,
    clear,
  };
};
