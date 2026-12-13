import { MIN_WORD_LENGTH } from './config';
import { canBuild } from './letters';

/** Every dictionary word the player can score with this big word (same rules as validateWord). */
export const countPossibleWords = (bigWord: string, dictionary: ReadonlySet<string>): number => {
  if (bigWord === '') return 0;
  let count = 0;
  for (const word of dictionary) {
    if (word.length >= MIN_WORD_LENGTH && word !== bigWord && canBuild(word, bigWord)) count++;
  }
  return count;
};
