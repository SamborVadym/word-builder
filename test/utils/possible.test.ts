import { countPossibleWords } from '../../src/utils/possible';
import { loadDictionary } from '../../src/data/words';

describe('countPossibleWords', () => {
  const dictionary = new Set(['tea', 'ear', 'at', 'teacher', 'rare', 'each', 'xyz']);

  it('counts words that follow the rules for the big word', () => {
    // tea, ear, each: long enough and buildable. "at" is too short, "teacher" is the big word,
    // "rare" needs two r's and "xyz" has unavailable letters.
    expect(countPossibleWords('teacher', dictionary)).toBe(3);
  });

  it('is 0 before a round starts', () => {
    expect(countPossibleWords('', dictionary)).toBe(0);
  });

  it('gives a sensible number with the real dictionary', async () => {
    const count = countPossibleWords('traveler', await loadDictionary());
    expect(count).toBeGreaterThanOrEqual(25);
  });
});
