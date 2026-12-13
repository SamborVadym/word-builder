import type { ValidationError } from '../../src/types/game';
import { errorMessage, validateWord } from '../../src/utils/validation';

const dictionary = new Set(['tea', 'ear', 'heart', 'earth', 'hat']);
const base = { bigWord: 'teacher', found: [] as string[], dictionary };

describe('validateWord', () => {
  it('accepts a valid word', () => {
    expect(validateWord({ ...base, word: 'tea' })).toEqual({ ok: true });
  });
  it('rejects words shorter than 3 letters', () => {
    expect(validateWord({ ...base, word: 'at' })).toEqual({ ok: false, error: 'too-short' });
  });
  it('rejects the big word itself', () => {
    expect(validateWord({ ...base, word: 'teacher' })).toEqual({ ok: false, error: 'is-big-word' });
  });
  it('rejects unavailable letters', () => {
    expect(validateWord({ ...base, word: 'tax' })).toEqual({ ok: false, error: 'bad-letters' });
  });
  it('rejects duplicates', () => {
    expect(validateWord({ ...base, word: 'tea', found: ['tea'] })).toEqual({ ok: false, error: 'duplicate' });
  });
  it('rejects words that are not in the dictionary', () => {
    expect(validateWord({ ...base, word: 'rec' })).toEqual({ ok: false, error: 'not-a-word' });
  });
});

describe('validateWord and plain inflections', () => {
  const words = new Set(['tea', 'heart', 'hate', 'hat', 'earth', 'seat', 'see', 'seed']);
  const args = { bigWord: 'hateseatedteas', found: [] as string[], dictionary: words };

  it('rejects a plural made by adding s', () => {
    expect(validateWord({ ...args, word: 'teas' })).toEqual({ ok: false, error: 'inflected' });
  });
  it('rejects a past tense made by adding ed or d', () => {
    expect(validateWord({ ...args, word: 'hated' })).toEqual({ ok: false, error: 'inflected' });
    expect(validateWord({ ...args, word: 'seated' })).toEqual({ ok: false, error: 'inflected' });
  });
  it('still accepts words that are on the list, even if they look inflected', () => {
    expect(validateWord({ ...args, word: 'seed' })).toEqual({ ok: true });
  });
  it('still says "not a word" when the shorter word is not on the list', () => {
    expect(validateWord({ ...args, word: 'hast' })).toEqual({ ok: false, error: 'not-a-word' });
  });
});

describe('errorMessage', () => {
  it.each<ValidationError>([
    'too-short',
    'is-big-word',
    'bad-letters',
    'duplicate',
    'not-a-word',
    'non-english',
    'check-failed',
    'inflected',
  ])('has a message for %s', (error) => {
    expect(errorMessage(error).length).toBeGreaterThan(0);
  });
});
