/**
 * The only place that uses localStorage (Vadym's exception for Word Builder): progress and settings must survive closing
 * the tab, or the daily streak can't work. Everything else (caches of online lookups) stays in sessionStorage.
 */

/** What is kept between visits: settings, best scores, stats and the daily streak. */
export const PERSISTENT_KEYS = [
  'word-builder:settings',
  'word-builder:best-scores',
  'word-builder:stats',
  'word-builder:daily',
] as const;

/** localStorage, or sessionStorage where the browser blocks it (some private modes), so the game still works. */
export const persistentStorage = (getLocal: () => Storage = () => window.localStorage): Storage => {
  try {
    return getLocal();
  } catch {
    return window.sessionStorage;
  }
};

/** One-off move of progress saved by older versions (which used sessionStorage); data already in `to` wins. */
export const migrateFromSession = (from: Storage = window.sessionStorage, to: Storage = persistentStorage()): void => {
  if (from === to) return;
  try {
    for (const key of PERSISTENT_KEYS) {
      const value = from.getItem(key);
      if (value !== null && to.getItem(key) === null) to.setItem(key, value);
      from.removeItem(key);
    }
  } catch {
    // Storage blocked or full: start fresh.
  }
};
