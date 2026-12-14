import type { ShareContent, ShareLink, ShareOutcome, ShareSection, ShareTarget } from '../types/share';

export const SHARE_URL = 'https://samborvadym.github.io/word-builder/';
export const SHARE_TITLE = 'Word Builder';

/** The address as shown in a picture, where it can't be tapped: without "https://". */
export const SHARE_URL_DISPLAY = 'samborvadym.github.io/word-builder/';

/**
 * The lines of a shared result, in order: title, word, the daily streak (only for the daily word), the score and the
 * link. The text and the story picture are both made from this list. Missed words are never part of it.
 */
export const shareSections = ({ bigWord, found, total, dailyStreak = null }: ShareContent, url = SHARE_URL): ShareSection[] => [
  { kind: 'title', text: 'Word Builder 🧩' },
  { kind: 'word', text: `Word: ${bigWord.toUpperCase()}` },
  ...(dailyStreak === null ? [] : [{ kind: 'streak' as const, text: `Daily word, ${dailyStreak} day streak 🔥` }]),
  { kind: 'found', text: `I found ${found} of ${total} words!` },
  { kind: 'link', text: `Try it: ${url}` },
];

/** The result without the link: for networks that take the link as a separate part. */
export const shareMessage = (content: ShareContent): string =>
  shareSections(content)
    .filter(({ kind }) => kind !== 'link')
    .map(({ text }) => text)
    .join('\n');

/** The text of a shared result: the big word, the score and the link. */
export const shareText = (content: ShareContent): string =>
  shareSections(content)
    .map(({ text }) => text)
    .join('\n');

/**
 * Direct share links for the networks that have a public share page (Instagram and TikTok have none, so only the phone's
 * share sheet covers them). The text is the whole message where the network has no separate link field.
 */
export const shareLinks = (content: ShareContent): ShareLink[] => {
  const message = encodeURIComponent(shareMessage(content));
  const full = encodeURIComponent(shareText(content));
  const url = encodeURIComponent(SHARE_URL);
  const title = encodeURIComponent(`I found ${content.found} of ${content.total} words in Word Builder`);
  return [
    { id: 'telegram', label: 'Telegram', href: `https://t.me/share/url?url=${url}&text=${message}`, newTab: true },
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${full}`, newTab: true },
    { id: 'viber', label: 'Viber', href: `viber://forward?text=${full}`, newTab: false },
    { id: 'x', label: 'X', href: `https://x.com/intent/post?text=${message}&url=${url}`, newTab: true },
    { id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${url}`, newTab: true, pasteText: true },
    { id: 'reddit', label: 'Reddit', href: `https://www.reddit.com/submit?url=${url}&title=${title}`, newTab: true },
  ];
};

/** True where the share sheet is the natural main action: a touch device whose browser has one (phones and tablets). */
export const prefersShareSheet = (
  target: ShareTarget = typeof navigator === 'undefined' ? {} : navigator,
  touch: boolean = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false),
): boolean => touch && typeof target.share === 'function';

/** Copies the text to the clipboard. */
export const copyText = async (
  text: string,
  target: ShareTarget = typeof navigator === 'undefined' ? {} : navigator,
): Promise<ShareOutcome> => {
  try {
    if (target.clipboard === undefined) return 'failed';
    await target.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
};

export const isAbort = (error: unknown): boolean => error instanceof DOMException && error.name === 'AbortError';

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
  return copyText(text, target);
};
