import type { CalendarDay } from '../types/daily';

type Props = { days: readonly CalendarDay[] };

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const squareClass = ({ played, today, future }: CalendarDay): string => {
  const fill = played ? 'bg-amber-400' : future ? 'bg-transparent' : 'bg-slate-800';
  return `block h-5 w-5 rounded ${fill} ${today ? 'ring-2 ring-slate-100' : ''}`;
};

/** The last few weeks, one square per day: amber when the daily word was played. */
export const StreakCalendar = ({ days }: Props) => {
  if (!days.some((day) => day.played)) return null;
  const weeks = days.length / 7;
  return (
    <table className="border-separate border-spacing-1.5">
      <caption className="pb-1 text-sm text-slate-400">Daily word, last {weeks} weeks</caption>
      <thead>
        <tr>
          {WEEKDAYS.map((name) => (
            <th key={name} scope="col" abbr={name} className="text-xs font-normal text-slate-500">
              {name[0]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: weeks }, (_, week) => (
          <tr key={week}>
            {days.slice(week * 7, week * 7 + 7).map((day) => (
              <td
                key={day.date}
                title={day.date}
                aria-label={`${day.date}${day.played ? ', played' : ''}${day.today ? ', today' : ''}`}
                data-played={day.played}
                className="p-0"
              >
                <span className={squareClass(day)} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
