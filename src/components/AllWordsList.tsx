import type { ResultWord } from '../utils/possible';
import { DefinitionHint } from './DefinitionHint';

type Props = { words: readonly ResultWord[] };

export const AllWordsList = ({ words }: Props) => (
  <ul aria-label="All possible words" className="flex flex-wrap justify-center gap-2">
    {words.map(({ word, found }) => (
      <li
        key={word}
        data-found={found}
        className={`rounded-full px-3 py-1 ${found ? 'bg-emerald-400/15 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}
      >
        {word}
        <DefinitionHint word={word} />
      </li>
    ))}
  </ul>
);
