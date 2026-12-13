import { useCallback, useReducer, useState, type ChangeEvent, type FormEvent } from 'react';
import { BIG_WORDS } from '../data/words';
import { GAME_DURATION_SECONDS } from '../utils/config';
import { gameReducer, initialGameState } from '../utils/game';
import { sanitizeInput } from '../utils/letters';
import { pickRandom } from '../utils/random';
import { useCountdown } from './useCountdown';

type Options = {
  dictionary: ReadonlySet<string>;
  bigWords?: readonly string[];
  random?: () => number;
  durationSeconds?: number;
};

/** Solo game state. A multiplayer mode can reuse the reducer and swap where the big word and timer come from. */
export const useGame = ({
  dictionary,
  bigWords = BIG_WORDS,
  random = Math.random,
  durationSeconds = GAME_DURATION_SECONDS,
}: Options) => {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const [input, setInput] = useState('');

  const finish = useCallback(() => dispatch({ type: 'finish' }), []);
  const remaining = useCountdown(durationSeconds, state.phase === 'playing', finish);

  const start = () => {
    setInput('');
    dispatch({ type: 'start', bigWord: pickRandom(bigWords, random) });
  };

  const reset = () => {
    setInput('');
    dispatch({ type: 'reset' });
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const cleaned = sanitizeInput(raw);
    setInput(cleaned);
    // Anything but a-z is dropped; tell the player instead of silently ignoring the key (e.g. Ukrainian layout).
    dispatch({ type: cleaned.length < raw.length ? 'badCharacters' : 'clearError' });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (input === '') return;
    dispatch({ type: 'submit', word: input, dictionary });
    setInput('');
  };

  return {
    phase: state.phase,
    bigWord: state.bigWord,
    words: state.words,
    error: state.error,
    input,
    remaining,
    start,
    reset,
    handleChange,
    handleSubmit,
  };
};
