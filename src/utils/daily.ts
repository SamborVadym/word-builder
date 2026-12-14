import type { DailyStatus, DailyStreak } from '../types/daily';
import { persistentStorage } from './storage';

const KEY = 'word-builder:daily';
export const EMPTY_STREAK: DailyStreak = { lastDate: null, streak: 0 };

const pad = (n: number): string => String(n).padStart(2, '0');

/** The local calendar day, as YYYY-MM-DD. */
export const dateKey = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** The day before a YYYY-MM-DD key. */
export const previousDay = (key: string): string => {
  const [year, month, day] = key.split('-').map(Number) as [number, number, number];
  return dateKey(new Date(year, month - 1, day - 1));
};

/** FNV-1a: a small, stable string hash, so every player gets the same word on the same day without a server. */
const hash = (text: string): number => {
  let value = 0x811c9dc5;
  for (const char of text) {
    value ^= char.charCodeAt(0);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value;
};

/** The shared big word of a day. */
export const dailyWord = (key: string, bigWords: readonly string[]): string => {
  if (bigWords.length === 0) throw new Error('Cannot pick from an empty list');
  return bigWords[hash(key) % bigWords.length] as string;
};

/** The streak after finishing the daily word on `today`: same day keeps it, the next day adds one, a gap starts over. */
export const advanceStreak = ({ lastDate, streak }: DailyStreak, today: string): DailyStreak => {
  if (lastDate === today) return { lastDate, streak };
  return { lastDate: today, streak: lastDate === previousDay(today) ? streak + 1 : 1 };
};

/** What to show on `today`: a streak only lasts while yesterday or today was played. */
export const dailyStatus = ({ lastDate, streak }: DailyStreak, today: string): DailyStatus => ({
  streak: lastDate === today || lastDate === previousDay(today) ? streak : 0,
  playedToday: lastDate === today,
});

export const readStreak = (storage: Storage = persistentStorage()): DailyStreak => {
  try {
    const value: unknown = JSON.parse(storage.getItem(KEY) ?? 'null');
    if (typeof value !== 'object' || value === null) return EMPTY_STREAK;
    const { lastDate, streak } = value as Record<string, unknown>;
    if (typeof lastDate !== 'string' || typeof streak !== 'number' || streak < 1) return EMPTY_STREAK;
    return { lastDate, streak };
  } catch {
    return EMPTY_STREAK;
  }
};

/** Saves a finished daily round and returns the new streak. */
export const recordDaily = (today: string, storage: Storage = persistentStorage()): DailyStreak => {
  const next = advanceStreak(readStreak(storage), today);
  try {
    storage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked or full: the streak just isn't remembered.
  }
  return next;
};
