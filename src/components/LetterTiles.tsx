import { usedTiles } from '../utils/letters';

type Props = { bigWord: string; letters: string; input: string };

export const LetterTiles = ({ bigWord, letters, input }: Props) => {
  const used = usedTiles(letters, input);
  return (
    <ul aria-label={`Word: ${bigWord}`} className="flex flex-wrap justify-center gap-1 sm:gap-1.5">
      {[...letters].map((letter, index) => (
        <li
          key={index}
          data-used={used[index]}
          className={`flex h-9 w-6 items-center justify-center rounded text-lg font-bold uppercase transition-colors sm:h-12 sm:w-8 sm:rounded-lg sm:text-2xl ${
            used[index] ? 'bg-slate-700 text-slate-500' : 'bg-amber-400 text-slate-900'
          }`}
        >
          {letter}
        </li>
      ))}
    </ul>
  );
};
