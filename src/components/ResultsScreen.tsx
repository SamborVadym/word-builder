import { useFocusOnMount } from '../hooks/useFocusOnMount';
import { useShare } from '../hooks/useShare';
import { shareText } from '../utils/share';
import { longestWord, sortForResults } from '../utils/game';
import { encouragement } from '../utils/encouragement';
import { resultWords, totalWords } from '../utils/possible';
import type { DailyStatus } from '../types/daily';
import type { ScoreUpdate } from '../types/scores';
import type { Stats } from '../types/stats';
import { missedWords } from '../utils/missed';
import { AllWordsList } from './AllWordsList';
import { DefinitionHint } from './DefinitionHint';
import { StatsPanel } from './StatsPanel';
import { MissedWords } from './MissedWords';
import { WordList } from './WordList';

type Props = {
  bigWord: string;
  words: readonly string[];
  possible: readonly string[];
  best?: ScoreUpdate | null;
  /** Set when this round was the daily word. */
  daily?: DailyStatus | null;
  /** The player pressed "End game" before the time ran out. */
  endedEarly?: boolean;
  stats?: Stats | undefined;
  showAll: boolean;
  onToggleShowAll: () => void;
  onPlayAgain: () => void;
};

const buttonClass = 'btn rounded-xl px-8 py-3 text-xl';

export const ResultsScreen = ({
  bigWord,
  words,
  possible,
  best = null,
  daily = null,
  endedEarly = false,
  stats,
  showAll,
  onToggleShowAll,
  onPlayAgain,
}: Props) => {
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const share = useShare(
    shareText({ bigWord, found: words.length, total: totalWords(possible, words), dailyStreak: daily?.streak ?? null }),
  );
  // Leaving at once with nothing found is not worth sharing.
  const canShare = !(endedEarly && words.length === 0);
  const longest = longestWord(words);
  const missed = missedWords(possible, words);
  // After "End game" the answers stay hidden (Vadym), so leaving early can't be used to peek at the words.
  const revealAnswers = !endedEarly;
  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-slate-100 outline-none">{endedEarly ? 'Round over!' : "Time's up!"}</h2>
      {daily !== null && (
        <p className="font-semibold text-amber-400" data-testid="daily-streak">
          Daily word done! Streak: {daily.streak} {daily.streak === 1 ? 'day' : 'days'}
        </p>
      )}
      <p className="text-slate-300">
        Word: <strong className="text-amber-400 uppercase">{bigWord}</strong>
        <DefinitionHint word={bigWord} large />
      </p>
      <p className="text-5xl font-bold text-emerald-400" data-testid="score">
        {words.length}
      </p>
      <p className="text-slate-300">
        {words.length === 1 ? 'word found' : 'words found'} of {totalWords(possible, words)} possible
      </p>
      <p className="text-lg font-semibold text-amber-400" data-testid="encouragement">
        {encouragement(words.length, totalWords(possible, words), best?.isNewBest ?? false)}
      </p>
      {best !== null && (
        <p className={best.isNewBest ? 'font-semibold text-emerald-400' : 'text-slate-400'} data-testid="best">
          {best.isNewBest ? 'New best for this word! ' : ''}Best for this word: {best.current.words[bigWord] ?? 0} · Best overall:{' '}
          {best.current.overall}
        </p>
      )}
      {stats && <StatsPanel stats={stats} />}
      {longest !== null && (
        <p className="text-slate-400">
          Longest word: <strong className="text-slate-100">{longest}</strong>
        </p>
      )}
      {showAll && revealAnswers ? (
        <AllWordsList words={resultWords(possible, words)} />
      ) : (
        <WordList words={sortForResults(words)} emptyText="You didn't find any words this time" />
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {revealAnswers && (
          <button
            type="button"
            onClick={onToggleShowAll}
            aria-pressed={showAll}
            className={`${buttonClass} btn-secondary`}
          >
            {showAll ? 'Show only my words' : 'Show all words'}
          </button>
        )}
        {canShare && (
          <button type="button" onClick={() => void share.onShare()} className={`${buttonClass} btn-secondary`}>
            Share
          </button>
        )}
        <button type="button" onClick={onPlayAgain} className={`${buttonClass} btn-primary`}>
          Play again
        </button>
      </div>
      <output className="min-h-6 text-slate-300">
        {share.status === 'copied' ? 'Copied!' : share.status === 'failed' ? "Couldn't share. Copy the result by hand." : ''}
      </output>
      {revealAnswers && !showAll && <MissedWords words={missed.words} more={missed.more} />}
    </section>
  );
};
