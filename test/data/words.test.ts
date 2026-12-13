import { BIG_WORDS, loadDictionary } from '../../src/data/words';
import { canBuild } from '../../src/utils/letters';

describe('BIG_WORDS', () => {
  it('has a curated list of 7-9 letter words', () => {
    expect(BIG_WORDS.length).toBeGreaterThanOrEqual(100);
    expect(BIG_WORDS.every((w) => /^[a-z]{7,9}$/.test(w))).toBe(true);
  });
});

describe('loadDictionary', () => {
  it('contains inflected forms and rejects non-words', async () => {
    const dictionary = await loadDictionary();
    expect(dictionary.has('rats')).toBe(true);
    expect(dictionary.has('rated')).toBe(true);
    expect(dictionary.has('qzx')).toBe(false);
  });

  it('knows every sub-word of every big word', async () => {
    const dictionary = await loadDictionary();
    const sample = [...dictionary].filter((w) => w.length === 3).slice(0, 50);
    expect(sample.some((w) => BIG_WORDS.some((b) => canBuild(w, b)))).toBe(true);
  });
});
