import { usedTiles } from '../utils/letters';

type Props = {
  bigWord: string;
  input: string;
  /** Tapped tiles, by index. */
  picked?: readonly number[];
  /** When given, every tile is a button that adds its letter (for touch screens). */
  onTap?: ((index: number) => void) | undefined;
};

const tileClass = (used: boolean) =>
  `flex h-11 w-8 items-center justify-center rounded-lg text-xl font-bold uppercase transition-colors sm:h-12 sm:w-10 sm:text-2xl ${
    used ? 'bg-slate-700 text-slate-500' : 'bg-amber-400 text-slate-900'
  }`;

export const LetterTiles = ({ bigWord, input, picked = [], onTap }: Props) => {
  const used = usedTiles(bigWord, input, picked);
  return (
    <ul aria-label={`Word: ${bigWord}`} className="flex flex-wrap justify-center gap-1 sm:gap-1.5">
      {[...bigWord].map((letter, index) => {
        const isUsed = used[index] === true;
        return (
          <li key={index} data-used={isUsed}>
            {onTap ? (
              <button
                type="button"
                aria-label={`Letter ${letter.toUpperCase()}`}
                disabled={isUsed}
                onClick={() => onTap(index)}
                className={`${tileClass(isUsed)} touch-manipulation select-none enabled:hover:bg-amber-300 enabled:active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200`}
              >
                {letter}
              </button>
            ) : (
              <span className={tileClass(isUsed)}>{letter}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
};
