import type { DailyStatus } from '../types/daily';
import type { Stats } from '../types/stats';
import { StatsPanel } from './StatsPanel';

type Props = {
  minutes: number;
  minLength: number;
  daily?: DailyStatus | undefined;
  stats?: Stats | undefined;
  onStart: () => void;
  onStartDaily?: (() => void) | undefined;
};

const buttonClass =
  'rounded-xl px-8 py-3 text-xl font-bold focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50';

export const StartScreen = ({ minutes, minLength, daily, stats, onStart, onStartDaily }: Props) => (
  <section className="flex flex-col items-center gap-6 text-center">
    <p className="max-w-md text-lg text-slate-300">
      You get a big word. Build as many smaller words from its letters as you can in{' '}
      {minutes} {minutes === 1 ? 'minute' : 'minutes'}.
    </p>
    <ul className="list-inside list-disc text-left text-slate-400">
      <li>Words must be real English words, at least {minLength} letters long</li>
      <li>Each letter can be used only as many times as it appears in the big word</li>
      <li>Every word counts once</li>
      <li>Type the word, or tap the letter tiles</li>
    </ul>
    <div className="flex flex-wrap justify-center gap-3">
      <button type="button" onClick={onStart} className={`${buttonClass} bg-amber-400 text-slate-900 hover:bg-amber-300`}>
        Start
      </button>
      {onStartDaily && (
        <button type="button" onClick={onStartDaily} className={`${buttonClass} bg-slate-800 text-slate-100 hover:bg-slate-700`}>
          Daily word
        </button>
      )}
    </div>
    {daily && (
      <p className="text-slate-400" data-testid="daily-status">
        The daily word is the same for everyone today.{' '}
        {daily.playedToday ? 'Done for today! ' : ''}
        Daily streak: <strong className="text-amber-400">{daily.streak}</strong>{' '}
        {daily.streak === 1 ? 'day' : 'days'}
      </p>
    )}
    {stats && <StatsPanel stats={stats} />}
  </section>
);
