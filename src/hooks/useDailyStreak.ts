import { useEffect, useRef, useState } from 'react';
import type { DailyStatus, DailyStreak } from '../types/daily';
import { dailyStatus, dateKey, readStreak, recordDaily } from '../utils/daily';

type Args = { finished: boolean; daily: boolean; now?: () => Date };

/** The daily-word streak; a finished daily round counts once. */
export const useDailyStreak = ({ finished, daily, now = () => new Date() }: Args): DailyStatus => {
  const [streak, setStreak] = useState<DailyStreak>(() => readStreak());
  const saved = useRef(false);
  const nowRef = useRef(now);

  useEffect(() => {
    nowRef.current = now;
  });

  useEffect(() => {
    if (!finished) {
      saved.current = false;
      return;
    }
    if (!daily || saved.current) return;
    saved.current = true;
    // oxlint-disable-next-line react/set-state-in-effect -- mirrors sessionStorage, which only an effect may write
    setStreak(recordDaily(dateKey(nowRef.current())));
  }, [finished, daily]);

  return dailyStatus(streak, dateKey(now()));
};
