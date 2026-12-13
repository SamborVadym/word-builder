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

describe('App with a long big word', () => {
  it('accepts real sub-words, rejects plurals and non-English input', async () => {
    jest.spyOn(Math, 'random').mockReturnValue((BIG_WORDS.indexOf('straightforward') + 0.5) / BIG_WORDS.length);
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Start' }));
    expect(screen.getByRole('list', { name: 'Word: straightforward' })).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: 'Your word' });

    await user.type(input, 'right{Enter}');
    await user.type(input, 'Forward{Enter}');
    expect(screen.queryByRole('alert')).toHaveTextContent('');
    expect(screen.getByRole('list', { name: 'Found words' })).toHaveTextContent('right');
    expect(screen.getByRole('list', { name: 'Found words' })).toHaveTextContent('forward');

    await user.type(input, 'rights{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent(/plurals/i);

    await user.type(input, 'кфкє');
    expect(screen.getByRole('alert')).toHaveTextContent(/English letters only/i);
  });
});
