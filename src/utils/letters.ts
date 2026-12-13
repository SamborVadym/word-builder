export type LetterCounts = Readonly<Record<string, number>>;

export const countLetters = (word: string): LetterCounts => {
  const counts: Record<string, number> = {};
  for (const letter of word) {
    counts[letter] = (counts[letter] ?? 0) + 1;
  }
  return counts;
};

/** True when `word` only uses letters of `source`, each no more often than it occurs there. */
export const canBuild = (word: string, source: string): boolean => {
  const available = countLetters(source);
  return Object.entries(countLetters(word)).every(([letter, n]) => (available[letter] ?? 0) >= n);
};

/** For each letter of `source`, whether `input` currently uses that tile (left to right). */
export const usedTiles = (source: string, input: string): boolean[] => {
  const remaining: Record<string, number> = { ...countLetters(input) };
  return [...source].map((letter) => {
    const left = remaining[letter] ?? 0;
    if (left > 0) {
      remaining[letter] = left - 1;
      return true;
    }
    return false;
  });
};

export const sanitizeInput = (value: string): string => value.toLowerCase().replace(/[^a-z]/g, '');
