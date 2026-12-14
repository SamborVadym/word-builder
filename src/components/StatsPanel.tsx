import type { Stats } from '../types/stats';
import { averageWords } from '../utils/stats';

type Props = { stats: Stats };

export const StatsPanel = ({ stats }: Props) => {
  if (stats.games === 0) return null;
  const items = [
    { label: stats.games === 1 ? 'Game played' : 'Games played', value: stats.games },
    { label: 'Average words', value: averageWords(stats) },
    { label: 'Best score', value: stats.best },
  ];
  return (
    <dl aria-label="Your stats" className="grid w-full max-w-md grid-cols-3 gap-2 text-center">
      {items.map(({ label, value }) => (
        <div key={label} className="rounded-lg bg-slate-800/60 px-2 py-3">
          <dt className="text-xs text-slate-400 uppercase">{label}</dt>
          <dd className="text-2xl font-bold text-slate-100">{value}</dd>
        </div>
      ))}
    </dl>
  );
};
