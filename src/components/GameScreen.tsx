import { useEffect, useRef, type ChangeEvent, type FormEvent, type Ref } from 'react';
import type { ValidationError } from '../types/game';
import { useTranslationNote } from '../hooks/useTranslationNote';
import { keepInputFocus } from '../utils/focus';
import { errorMessage } from '../utils/validation';
import { formatTime } from '../utils/time';
import { DefinitionHint } from './DefinitionHint';
import { EndGameButton } from './EndGameButton';
import { LetterTiles } from './LetterTiles';
import { WordList } from './WordList';

type Props = {
  bigWord: string;
  minLength: number;
  words: readonly string[];
  input: string;
  /** Tapped tiles, by index. */
  picked?: readonly number[];
  error: ValidationError | null;
  remaining: number;
  checking: boolean;
  total: number;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent) => void;
  onTap?: (index: number) => void;
  onBackspace?: () => void;
  onClear?: () => void;
  /** The input row; shakes when a word is rejected. */
  shakeRef?: Ref<HTMLDivElement>;
  /** "End game": finish the round early, after a confirm. */
  end?: { confirming: boolean; onAsk: () => void; onConfirm: () => void; onCancel: () => void } | undefined;
};

const LOW_TIME_SECONDS = 30;


export const GameScreen = ({
  bigWord,
  minLength,
  words,
  input,
  picked = [],
  error,
  remaining,
  checking,
  total,
  onChange,
  onSubmit,
  onTap,
  onBackspace,
  onClear,
  shakeRef,
  end,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const note = useTranslationNote(words);

  useEffect(() => {
    // On a touch screen the keyboard would pop up and cover the tiles, so only focus where there is a real pointer.
    if (window.matchMedia?.('(pointer: coarse)').matches) return;
    inputRef.current?.focus();
  }, []);

  return (
    <section className="flex flex-col items-center gap-6">
      <div className="flex w-full items-center justify-between text-lg">
        <span className="text-slate-300">
          Words: <strong className="text-emerald-400">{words.length}</strong>
          <span className="text-slate-400"> of {total} possible</span>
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
        <LetterTiles bigWord={bigWord} input={input} picked={picked} onTap={onTap} />
        <DefinitionHint word={bigWord} large />
      </div>

      <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-2">
        <div ref={shakeRef} className="flex gap-2">
          <div className="relative min-w-0 flex-1">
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
              placeholder="Type or tap letters"
              className="w-full rounded-lg bg-slate-800 py-3 pr-11 pl-4 text-xl text-slate-100 lowercase outline-none ring-2 ring-slate-700 focus:ring-amber-400"
            />
            {onClear && input !== '' && (
              <button
                type="button"
                onClick={onClear}
                onMouseDown={keepInputFocus}
                aria-label="Clear"
                title="Clear"
                className="btn btn-icon absolute top-1/2 right-2 h-8 w-8 -translate-y-1/2 text-lg"
              >
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
          {onBackspace && (
            // Only on touch screens: a keyboard already has Backspace.
            <button
              type="button"
              onClick={onBackspace}
              onMouseDown={keepInputFocus}
              disabled={input === ''}
              aria-label="Delete last letter"
              title="Delete last letter"
              className="btn btn-secondary hidden rounded-lg px-4 text-xl ring-1 ring-slate-700 pointer-coarse:inline-flex"
            >
              <span aria-hidden="true">⌫</span>
            </button>
          )}
          <button type="submit" onMouseDown={keepInputFocus} className="btn btn-primary rounded-lg px-5">
            Add
          </button>
        </div>
        <p role="alert" className="min-h-6 text-rose-400">
          {error === null ? '' : errorMessage(error, minLength)}
        </p>
        <output className="block min-h-6 text-slate-400">
          {checking ? 'Checking online…' : note === null ? '' : (
            <>
              <strong className="text-slate-100">{note.word}</strong> — {note.text}
            </>
          )}
        </output>
      </form>

      {/* Read out by screen readers when a word is added (the list itself is not a live region). */}
      <output className="sr-only" data-testid="word-announcement">
        {words[0] === undefined ? '' : `${words[0]} added. ${words.length} ${words.length === 1 ? 'word' : 'words'} found`}
      </output>

      <WordList words={words} emptyText="Your words will show up here" />

      {end && <EndGameButton {...end} />}
    </section>
  );
};
