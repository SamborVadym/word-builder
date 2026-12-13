import { pickRandom, shuffle } from '../../src/utils/random';

describe('pickRandom', () => {
  it('picks by the random value', () => {
    expect(pickRandom(['a', 'b', 'c'], () => 0)).toBe('a');
    expect(pickRandom(['a', 'b', 'c'], () => 0.5)).toBe('b');
  });
  it('never goes past the end', () => {
    expect(pickRandom(['a', 'b'], () => 1)).toBe('b');
  });
  it('uses Math.random by default', () => {
    expect(['a', 'b']).toContain(pickRandom(['a', 'b']));
  });
  it('throws on an empty list', () => {
    expect(() => pickRandom([])).toThrow('empty list');
  });
});

describe('shuffle', () => {
  it('returns a permutation and leaves the input alone', () => {
    const items = ['a', 'b', 'c', 'd'];
    const result = shuffle(items, () => 0.3);
    expect([...result].sort()).toEqual(items);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
  });

  it('is deterministic for a given random source', () => {
    expect(shuffle(['a', 'b', 'c'], () => 0)).toEqual(['b', 'c', 'a']);
  });

  it('copes with an empty list and an extreme random value', () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle(['a', 'b'], () => 0.9999999).sort()).toEqual(['a', 'b']);
  });
});
