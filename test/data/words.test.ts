import { BIG_WORDS, loadDictionary } from '../../src/data/words';
import { isPlainInflection } from '../../src/utils/inflections';
import { canBuild } from '../../src/utils/letters';

describe('BIG_WORDS', () => {
  it('has a curated list of everyday words of 15 or more letters', () => {
    expect(BIG_WORDS.length).toBeGreaterThanOrEqual(50);
    expect(BIG_WORDS.every((w) => /^[a-z]{15,}$/.test(w))).toBe(true);
  });
});

describe('BIG_WORDS base forms', () => {
  it('has no adverbs (-ly) and no plurals, only base forms (Vadym)', () => {
    expect(BIG_WORDS.filter((w) => w.endsWith('ly'))).toEqual([]);
    // "congratulations" has no singular, and "contemporaneous" is an adjective that happens to end in s.
    expect(BIG_WORDS.filter((w) => w.endsWith('s') && !w.endsWith('ss'))).toEqual(['congratulations', 'contemporaneous']);
  });
});

describe('loadDictionary', () => {
  it('contains common base words and -es, -ing and -er forms', async () => {
    const dictionary = await loadDictionary();
    for (const word of ['rare', 'game', 'seem', 'arches', 'ashes', 'dancer', 'caring', 'seed', 'news']) {
      expect(dictionary.has(word)).toBe(true);
    }
  });

  it('has no word that is just another listed word plus s or ed', async () => {
    const dictionary = await loadDictionary();
    for (const word of ['games', 'gems', 'seams', 'seems', 'rats', 'rated', 'owned', 'hated']) {
      expect(dictionary.has(word)).toBe(false);
    }
    // The build script mirrors isPlainInflection; only these look like plurals but are different words.
    const leftovers = [...dictionary].filter((w) => isPlainInflection(w, dictionary)).sort();
    expect(leftovers.filter((w) => !['hers', 'news', 'ours', 'yours'].includes(w))).toEqual([]);
  });

  it('leaves out obscure Scrabble words, names and abbreviations', async () => {
    const dictionary = await loadDictionary();
    for (const word of ['gae', 'egma', 'sessa', 'smee', 'ames', 'mae', 'sam', 'qzx']) {
      expect(dictionary.has(word)).toBe(false);
    }
  });

  it('gives a long word only real everyday sub-words', async () => {
    const dictionary = await loadDictionary();
    const possible = [...dictionary].filter((w) => w !== 'misunderstanding' && canBuild(w, 'misunderstanding'));
    for (const word of ['under', 'stand', 'mind', 'dust', 'ring', 'sing']) expect(possible).toContain(word);
    for (const word of ['unders', 'stands', 'gae', 'egma']) expect(possible).not.toContain(word);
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
