import { DefinitionHint } from './DefinitionHint';

type Props = { words: readonly string[]; emptyText?: string };

export const WordList = ({ words, emptyText = 'No words yet' }: Props) => {
  if (words.length === 0) {
    return <p className="text-center text-slate-400">{emptyText}</p>;
  }
  return (
    <ul aria-label="Found words" className="flex flex-wrap justify-center gap-2">
      {words.map((word) => (
        <li key={word} className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-400">
          {word}
          <DefinitionHint word={word} />
        </li>
      ))}
    </ul>
  );
};
