import { canBuild, countLetters, sanitizeInput, usedTiles } from '../../src/utils/letters';

describe('countLetters', () => {
  it('counts each letter', () => {
    expect(countLetters('hello')).toEqual({ h: 1, e: 1, l: 2, o: 1 });
  });
});

describe('canBuild', () => {
  it('allows words made from the available letters', () => {
    expect(canBuild('tea', 'teacher')).toBe(true);
  });
  it('rejects letters that are not available', () => {
    expect(canBuild('tax', 'teacher')).toBe(false);
  });
  it('rejects a letter used more often than it occurs', () => {
    expect(canBuild('tee', 'teacher')).toBe(true);
    expect(canBuild('teet', 'teacher')).toBe(false);
  });
});

describe('usedTiles', () => {
  it('marks tiles used by the input, left to right', () => {
    expect(usedTiles('seed', 'es')).toEqual([true, true, false, false]);
  });
  it('marks repeated letters one tile at a time', () => {
    expect(usedTiles('seed', 'e')).toEqual([false, true, false, false]);
  });
  it('ignores letters that are not in the source', () => {
    expect(usedTiles('ab', 'z')).toEqual([false, false]);
  });
});

describe('sanitizeInput', () => {
  it('lowercases and strips everything but a-z', () => {
    expect(sanitizeInput('He11o, Wörld!')).toBe('heowrld');
  });
});
