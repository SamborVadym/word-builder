import { longestWord, sortForResults } from '../utils/game';
import { WordList } from './WordList';

type Props = {
  bigWord: string;
  words: readonly string[];
  possibleCount: number;
  onPlayAgain: () => void;
};

export const ResultsScreen = ({ bigWord, words, possibleCount, onPlayAgain }: Props) => {
  const longest = longestWord(words);
  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <h2 className="text-2xl font-bold text-slate-100">Time's up!</h2>
      <p className="text-slate-300">
        Big word: <strong className="text-amber-400 uppercase">{bigWord}</strong>
      </p>
      <p className="text-5xl font-bold text-emerald-400" data-testid="score">
        {words.length}
      </p>
      <p className="text-slate-300">
        {words.length === 1 ? 'word found' : 'words found'} of {possibleCount} possible
      </p>
      {longest !== null && (
        <p className="text-slate-400">
          Longest word: <strong className="text-slate-100">{longest}</strong>
        </p>
      )}
      <WordList words={sortForResults(words)} emptyText="You didn't find any words this time" />
      <button
        type="button"
        onClick={onPlayAgain}
        className="rounded-xl bg-amber-400 px-8 py-3 text-xl font-bold text-slate-900 hover:bg-amber-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50"
      >
        Play again
      </button>
    </section>
  );
};
