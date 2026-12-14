/** The daily-word streak: the last day (YYYY-MM-DD, local time) a daily round was finished, and how many days in a row. */
export type DailyStreak = { lastDate: string | null; streak: number };

/** What the screens show about the daily word. */
export type DailyStatus = { streak: number; playedToday: boolean };
