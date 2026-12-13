export const pickRandom = <T>(items: readonly T[], random: () => number = Math.random): T => {
  if (items.length === 0) throw new Error('Cannot pick from an empty list');
  const index = Math.min(items.length - 1, Math.floor(random() * items.length));
  return items[index] as T;
};

/** A shuffled copy (Fisher-Yates). */
export const shuffle = <T>(items: readonly T[], random: () => number = Math.random): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
};
