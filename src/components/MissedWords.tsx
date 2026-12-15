import { useSavedWords } from '../hooks/useSavedWords';
import { useHelp } from '../hooks/useLearner';
import { useMissedDefinitions } from '../hooks/useMissedDefinitions';
import { definitionLine } from '../utils/missed';

type Props = { words: readonly string[]; more: number };

export const MissedWords = ({ words, more }: Props) => {
  const definitions = useMissedDefinitions(words, useHelp());
  const saved = useSavedWords();
  if (words.length === 0) return null;
  return (
    <section aria-labelledby="missed-heading" className="w-full max-w-md text-left">
      <h3 id="missed-heading" className="mb-2 text-center text-lg font-semibold text-slate-200">
        Words you missed
      </h3>
      <ul aria-label="Missed words" className="flex flex-col gap-2">
        {words.map((word) => (
          <li key={word} className="flex items-start justify-between gap-3 rounded-lg bg-slate-800/60 px-3 py-2">
            <span>
              <strong className="text-slate-100">{word}</strong>
              <span className="text-slate-400"> · {definitionLine(definitions[word])}</span>
            </span>
            <button
              type="button"
              onClick={() => saved.toggle(word)}
              aria-pressed={saved.isSaved(word)}
              aria-label={`${saved.isSaved(word) ? 'Unsave' : 'Save'} ${word}`}
              className={`btn btn-secondary shrink-0 rounded-lg px-3 py-1 text-sm ${saved.isSaved(word) ? 'text-amber-400' : ''}`}
            >
              {saved.isSaved(word) ? 'Saved' : 'Save'}
            </button>
          </li>
        ))}
      </ul>
      {more > 0 && (
        <p className="mt-2 text-center text-sm text-slate-400">
          and {more} more under "Show all words"
        </p>
      )}
    </section>
  );
};
