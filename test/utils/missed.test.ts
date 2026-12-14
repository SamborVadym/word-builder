import { definitionLine, missedWords, shortDefinition } from '../../src/utils/missed';

const found = (text: string) => ({ status: 'found' as const, entries: [{ partOfSpeech: 'noun', text }] });

describe('missedWords', () => {
  it('lists the longest missed words first and counts the rest', () => {
    expect(missedWords(['cheat', 'each', 'tea', 'ear', 'ace'], ['each'], 2)).toEqual({ words: ['cheat', 'tea'], more: 2 });
  });
  it('uses a default limit of 8', () => {
    const possible = Array.from({ length: 10 }, (_, i) => `w${i}`);
    expect(missedWords(possible, [])).toEqual({ words: possible.slice(0, 8), more: 2 });
  });
  it('has nothing when every word was found', () => {
    expect(missedWords(['tea'], ['tea'])).toEqual({ words: [], more: 0 });
  });
});

describe('shortDefinition', () => {
  it('keeps a short definition, without the final full stop', () => {
    expect(shortDefinition(found('A hot drink.'))).toBe('A hot drink');
  });
  it('cuts a long definition at a word boundary', () => {
    expect(shortDefinition(found('one two, three four'), 12)).toBe('one two…');
    expect(shortDefinition(found('abcdefghijklmnop'), 5)).toBe('abcde…');
    expect(shortDefinition(found('one two. three four'), 12)).toBe('one two…');
  });
  it('is null without a definition', () => {
    expect(shortDefinition({ status: 'missing' })).toBeNull();
    expect(shortDefinition({ status: 'found', entries: [] })).toBeNull();
  });
});

describe('definitionLine', () => {
  it('describes every state', () => {
    expect(definitionLine(undefined)).toBe('Loading…');
    expect(definitionLine({ status: 'unavailable' })).toBe("Couldn't load the definition");
    expect(definitionLine({ status: 'missing' })).toBe('No definition found');
    expect(definitionLine(found('A drink.'))).toBe('A drink');
  });
});
