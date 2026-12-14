/** What the player gets after pressing Share: the share sheet took it, it was copied, the player closed the sheet, or nothing worked. */
export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/** What the Share button shows next to it. */
export type ShareStatus = 'idle' | 'copied' | 'failed';

/** What a shared result says. It never includes the words the player missed. */
export type ShareContent = {
  bigWord: string;
  found: number;
  total: number;
  /** Set for a daily round: the streak after it. */
  dailyStreak?: number | null;
};

/** The parts of `navigator` that sharing uses (for tests). */
export type ShareTarget = {
  share?: (data: { title?: string; text?: string }) => Promise<void>;
  clipboard?: { writeText: (text: string) => Promise<void> };
};
