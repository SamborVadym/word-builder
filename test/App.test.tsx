import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import { BIG_WORDS } from '../src/data/words';

describe('App', () => {
  afterEach(() => jest.useRealTimers());

  it('plays a full round in the browser', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);
    const bigWord = BIG_WORDS[0] as string;
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    jest.useFakeTimers({ doNotFake: ['setTimeout', 'queueMicrotask', 'nextTick'] });

    render(<App />);
    expect(screen.getByText(/loading dictionary/i)).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Start' }));

    expect(screen.getByRole('list', { name: `Word: ${bigWord}` })).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('3:00');

    const input = screen.getByRole('textbox', { name: 'Your word' });
    expect(input).toHaveFocus();

    await user.type(input, 'ab{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 3 letters/i);

    await user.type(input, `${bigWord}{Enter}`);
    expect(screen.getByRole('alert')).toHaveTextContent(/big word itself/i);

    await user.type(input, 'zzz{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(/only use the letters/i);

    await user.type(input, 'ggg{Enter}');

    // A real sub-word of the first big word: first three letters not guaranteed to be a word, so search.
    const { loadDictionary } = await import('../src/data/words');
    const { canBuild } = await import('../src/utils/letters');
    const dictionary = await loadDictionary();
    const word = [...dictionary].find((w) => w.length === 3 && canBuild(w, bigWord)) as string;
    expect(screen.getByText(/^Words:/)).toHaveTextContent(/^Words: 0 · Goal: \d+$/);
    await user.type(input, `${word}{Enter}`);
    expect(screen.getByRole('list', { name: 'Found words' })).toHaveTextContent(word);
    expect(screen.getByText(/^Words:/)).toHaveTextContent(/^Words: 1 · Goal: \d+$/);

    await user.type(input, `${word}{Enter}`);
    expect(screen.getByRole('alert')).toHaveTextContent(/already found/i);

    act(() => jest.advanceTimersByTime(180_000));
    await waitFor(() => expect(screen.getByText("Time's up!")).toBeInTheDocument());
    expect(screen.getByTestId('score')).toHaveTextContent('1');
    expect(screen.getByText(/^Goal: \d+ · \d+ possible in total$/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Show all words' }));
    const all = screen.getByRole('list', { name: 'All possible words' });
    expect(all).toHaveTextContent(word);
    expect(within(all).getAllByRole('listitem').length).toBeGreaterThan(10);
    expect(within(all).getByText(word)).toHaveAttribute('data-found', 'true');
    await user.click(screen.getByRole('button', { name: 'Show only my words' }));
    expect(screen.queryByRole('list', { name: 'All possible words' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Show all words' }));
    await user.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });
});

describe('App with the big word "traveler"', () => {
  it('accepts "rare" and "tree", warns about non-English input', async () => {
    jest.spyOn(Math, 'random').mockReturnValue((BIG_WORDS.indexOf('traveler') + 0.5) / BIG_WORDS.length);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Start' }));
    expect(screen.getByRole('list', { name: 'Word: traveler' })).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: 'Your word' });

    await user.type(input, 'rare{Enter}');
    await user.type(input, 'Tree{Enter}');
    expect(screen.queryByRole('alert')).toHaveTextContent('');
    expect(screen.getByRole('list', { name: 'Found words' })).toHaveTextContent('rare');
    expect(screen.getByRole('list', { name: 'Found words' })).toHaveTextContent('tree');

    await user.type(input, 'кфкє');
    expect(screen.getByRole('alert')).toHaveTextContent(/English letters only/i);
  });
});

describe('App settings', () => {
  it('switches the theme and the round length, and remembers them for the tab', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('button', { name: 'Start' });
    expect(screen.getByText(/in 3 minutes/)).toBeInTheDocument();
    expect(document.documentElement.dataset['theme']).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('radio', { name: 'Light' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Round length' }), '1');
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(JSON.parse(sessionStorage.getItem('word-builder:settings') as string)).toEqual({
      theme: 'light',
      durationMinutes: 1,
    });

    await user.click(screen.getByRole('button', { name: 'Back to the game' }));
    expect(screen.getByText(/in 1 minute\./)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('timer')).toHaveTextContent('1:00');
    expect(screen.getByRole('button', { name: 'Settings' })).toBeDisabled();
  });
});
