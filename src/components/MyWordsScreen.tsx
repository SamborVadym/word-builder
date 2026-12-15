import { useSavedWords } from '../hooks/useSavedWords';
import { useMissedDefinitions } from '../hooks/useMissedDefinitions';
import { definitionLine } from '../utils/missed';
import { fetchTranslationFirst } from '../utils/translations';

type Props = { onBack: () => void };

export const MyWordsScreen = ({ onBack }: Props) => {
  const { words, remove } = useSavedWords();
  const translations = useMissedDefinitions(words, fetchTranslationFirst);
  return (
    <section className="flex w-full max-w-md flex-col gap-4 text-left">
      <h2 className="text-2xl font-semibold text-slate-100">My words</h2>
      {words.length === 0 ? (
        <p className="text-slate-400">
          Nothing saved yet. After a round, press "Save" next to a word you missed to revise it here.
        </p>
      ) : (
        <ul aria-label="Saved words" className="flex flex-col gap-2">
          {words.map((word) => (
            <li key={word} className="flex items-start justify-between gap-3 rounded-lg bg-slate-800/60 px-3 py-2">
              <span>
                <strong className="text-slate-100">{word}</strong>
                <span className="text-slate-400"> · {definitionLine(translations[word])}</span>
              </span>
              <button
                type="button"
                onClick={() => remove(word)}
                aria-label={`Remove ${word}`}
                className="btn btn-secondary shrink-0 rounded-lg px-3 py-1 text-sm"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-slate-400">Saved words are kept only until you close this tab.</p>
      <button type="button" onClick={onBack} className="btn btn-primary self-start rounded-xl px-6 py-2">
        Back to the game
      </button>
    </section>
  );
};
