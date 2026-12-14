import type { ShareContent, ShareOutcome, ShareTarget } from '../types/share';

export const SHARE_URL = 'https://samborvadym.github.io/word-builder/';
export const SHARE_TITLE = 'Word Builder';

/** The text of a shared result: the big word, the score and the link. Missed words are never part of it. */
export const shareText = ({ bigWord, found, total, dailyStreak = null }: ShareContent): string =>
  [
    'Word Builder 🧩',
    `Word: ${bigWord.toUpperCase()}`,
    ...(dailyStreak === null ? [] : [`Daily word, ${dailyStreak} day streak 🔥`]),
    `I found ${found} of ${total} words!`,
    `Try it: ${SHARE_URL}`,
  ].join('\n');

const isAbort = (error: unknown): boolean => error instanceof DOMException && error.name === 'AbortError';

/**
 * Opens the system share sheet where the browser has one (phones, some desktops); otherwise, or when the sheet can't
 * open, copies the text to the clipboard.
 */
export const shareResult = async (
  text: string,
  target: ShareTarget = typeof navigator === 'undefined' ? {} : navigator,
): Promise<ShareOutcome> => {
  if (typeof target.share === 'function') {
    try {
      await target.share({ title: SHARE_TITLE, text });
      return 'shared';
    } catch (error) {
      // The player closing the sheet is not a failure, and must not copy anything behind their back.
      if (isAbort(error)) return 'cancelled';
    }
  }
  try {
    if (target.clipboard === undefined) return 'failed';
    await target.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
};
