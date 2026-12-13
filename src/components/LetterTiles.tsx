import { usedTiles } from '../utils/letters';

type Props = { bigWord: string; input: string };

export const LetterTiles = ({ bigWord, input }: Props) => {
  const used = usedTiles(bigWord, input);
  return (
    <ul aria-label={`Big word: ${bigWord}`} className="flex flex-wrap justify-center gap-2">
      {[...bigWord].map((letter, index) => (
        <li
          key={index}
          data-used={used[index]}
          className={`flex h-12 w-10 items-center justify-center rounded-lg text-2xl font-bold uppercase transition-colors sm:h-14 sm:w-12 sm:text-3xl ${
            used[index] ? 'bg-slate-700 text-slate-500' : 'bg-amber-400 text-slate-900'
          }`}
        >
          {letter}
        </li>
      ))}
    </ul>
  );
};
