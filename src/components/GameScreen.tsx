import { useEffect, useRef, type ChangeEvent, type FormEvent } from 'react';
import { errorMessage, type ValidationError } from '../utils/validation';
import { formatTime } from '../utils/time';
import { DefinitionHint } from './DefinitionHint';
import { LetterTiles } from './LetterTiles';
import { WordList } from './WordList';

type Props = {
  bigWord: string;
  tiles: string;
  minLength: number;
  words: readonly string[];
  input: string;
  error: ValidationError | null;
  remaining: number;
  checking: boolean;
  goal: number;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent) => void;
  onShuffle: () => void;
};

const LOW_TIME_SECONDS = 30;

export const GameScreen = ({
  bigWord,
  tiles,
  minLength,
  words,
  input,
  error,
  remaining,
  checking,
  goal,
  onChange,
  onSubmit,
  onShuffle,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <section className="flex flex-col items-center gap-6">
      <div className="flex w-full items-center justify-between text-lg">
        <span className="text-slate-300">
          Words: <strong className="text-emerald-400">{words.length}</strong>
          <span data-reached={words.length >= goal} className={words.length >= goal ? 'text-emerald-400' : 'text-slate-400'}>
            {' · '}Goal: {goal}
            {words.length >= goal ? ' ✓' : ''}
          </span>
        </span>
        <span
          role="timer"
          aria-label="Time left"
          className={`font-mono text-2xl font-bold ${remaining <= LOW_TIME_SECONDS ? 'text-rose-400' : 'text-slate-100'}`}
        >
          {formatTime(remaining)}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <LetterTiles bigWord={bigWord} letters={tiles} input={input} />
        <DefinitionHint word={bigWord} large />
        <button
          type="button"
          aria-label="Shuffle letters"
          title="Shuffle letters"
          onClick={onShuffle}
          className="rounded-full p-1.5 text-slate-400 hover:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
          </svg>
        </button>
      </div>

      <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-2">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={onChange}
            aria-label="Your word"
            aria-invalid={error !== null}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Type a word and press Enter"
            className="min-w-0 flex-1 rounded-lg bg-slate-800 px-4 py-3 text-xl text-slate-100 lowercase outline-none ring-2 ring-slate-700 focus:ring-amber-400"
          />
          <button
            type="submit"
            className="rounded-lg bg-amber-400 px-5 font-bold text-slate-900 hover:bg-amber-300"
          >
            Add
          </button>
        </div>
        <p role="alert" className="min-h-6 text-rose-400">
          {error === null ? '' : errorMessage(error, minLength)}
        </p>
        <output className="block min-h-6 text-slate-400">
          {checking ? 'Checking online…' : ''}
        </output>
      </form>

      <WordList words={words} emptyText="Your words will show up here" />
    </section>
  );
};
