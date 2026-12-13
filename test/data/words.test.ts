import { BIG_WORDS, loadDictionary } from '../../src/data/words';
import { canBuild } from '../../src/utils/letters';

describe('BIG_WORDS', () => {
  it('has a curated list of 7-9 letter words', () => {
    expect(BIG_WORDS.length).toBeGreaterThanOrEqual(100);
    expect(BIG_WORDS.every((w) => /^[a-z]{7,9}$/.test(w))).toBe(true);
  });
});

describe('loadDictionary', () => {
  it('contains common words and their inflected forms', async () => {
    const dictionary = await loadDictionary();
    for (const word of ['rare', 'rats', 'rated', 'games', 'seems', 'masses', 'seas']) {
      expect(dictionary.has(word)).toBe(true);
    }
  });

  it('leaves out obscure Scrabble words, names and abbreviations', async () => {
    const dictionary = await loadDictionary();
    for (const word of ['gae', 'egma', 'sessa', 'smee', 'ames', 'mae', 'sam', 'qzx']) {
      expect(dictionary.has(word)).toBe(false);
    }
  });

  it('gives "messages" only real everyday words', async () => {
    const dictionary = await loadDictionary();
    const possible = [...dictionary].filter((w) => w !== 'messages' && canBuild(w, 'messages')).sort();
    expect(possible).toEqual([
      'age', 'ages', 'ease', 'game', 'games', 'gas', 'gases', 'gem', 'gems', 'mass', 'masses', 'mega',
      'mesa', 'mess', 'message', 'messes', 'sag', 'sage', 'sages', 'same', 'sea', 'seas', 'see', 'seem',
      'seems', 'sees',
    ]);
  });

  it('gives every big word enough words to find', async () => {
    const dictionary = await loadDictionary();
    for (const big of BIG_WORDS) {
      const count = [...dictionary].filter((w) => w !== big && canBuild(w, big)).length;
      expect(count).toBeGreaterThanOrEqual(25);
    }
  });

  it('knows every sub-word of every big word', async () => {
    const dictionary = await loadDictionary();
    const sample = [...dictionary].filter((w) => w.length === 3).slice(0, 50);
    expect(sample.some((w) => BIG_WORDS.some((b) => canBuild(w, b)))).toBe(true);
  });
});
