import type { DefinitionResult } from '../../src/types/definitions';
import bigWords from '../../src/data/big-words.json';
import translations from '../../src/data/big-word-translations.json';
import { fetchHelp, fetchTranslation } from '../../src/utils/translations';

const definition: DefinitionResult = { status: 'found', entries: [{ partOfSpeech: 'noun', text: 'A thing.' }] };

describe('bundled translations', () => {
  it('cover every big word, with no stray entries', () => {
    const table = translations as Record<string, string>;
    expect(bigWords.filter((word) => !table[word])).toEqual([]);
    expect(Object.keys(table).filter((word) => !bigWords.includes(word))).toEqual([]);
  });
});

describe('fetchTranslation', () => {
  it('returns the Ukrainian translation, or null for an unknown word', async () => {
    expect(await fetchTranslation('kitchen')).toBe('кухня');
    expect(await fetchTranslation('zzz')).toBeNull();
    expect(await fetchTranslation('constructor')).toBeNull();
  });
});

describe('fetchHelp', () => {
  it('translates at pre-intermediate and below', async () => {
    const lookup = jest.fn(() => Promise.resolve(definition));
    expect(await fetchHelp('kitchen', 'beginner', lookup)).toEqual({ status: 'found', entries: [{ partOfSpeech: '', text: 'кухня' }] });
    expect(await fetchHelp('kitchen', 'pre-intermediate', lookup)).toMatchObject({ status: 'found' });
    expect(lookup).not.toHaveBeenCalled();
  });

  it('shows the definition above that level', async () => {
    const lookup = jest.fn(() => Promise.resolve(definition));
    expect(await fetchHelp('kitchen', 'intermediate', lookup)).toBe(definition);
  });

  it('falls back to the definition when there is no translation', async () => {
    const lookup = jest.fn(() => Promise.resolve(definition));
    expect(await fetchHelp('zzz', 'beginner', lookup)).toBe(definition);
    expect(lookup).toHaveBeenCalledWith('zzz');
  });

  it('uses the real definition lookup by default', async () => {
    expect(await fetchHelp('kitchen', 'advanced')).toMatchObject({ status: 'found' });
  });
});
