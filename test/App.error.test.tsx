import { render, screen } from '@testing-library/react';
import { App } from '../src/App';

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
