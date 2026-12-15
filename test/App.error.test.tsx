import { render, screen } from '@testing-library/react';
import { App } from '../src/App';

// The interface defaults to Ukrainian; these tests read it in English.
beforeEach(() => localStorage.setItem('word-builder:settings', JSON.stringify({ language: 'en' })));

jest.mock('../src/data/words', () => ({
  BIG_WORDS: ['teacher'],
  loadDictionary: () => Promise.reject(new Error('fail')),
}));

describe('App when the dictionary fails to load', () => {
  it('shows an error', async () => {
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load/i);
  });
});
