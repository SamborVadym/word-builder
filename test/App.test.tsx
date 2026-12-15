import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import { BIG_WORDS } from '../src/data/words';

// The interface defaults to Ukrainian; these tests read it in English.
beforeEach(() => localStorage.setItem('word-builder:settings', JSON.stringify({ language: 'en' })));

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
    expect(screen.getByText(/^Words:/)).toHaveTextContent(/^Words: 0 of \d+ possible$/);
    await user.type(input, `${word}{Enter}`);
    expect(screen.getByRole('list', { name: 'Found words' })).toHaveTextContent(word);
    expect(screen.getByText(/^Words:/)).toHaveTextContent(/^Words: 1 of \d+ possible$/);

    await user.type(input, `${word}{Enter}`);
    expect(screen.getByRole('alert')).toHaveTextContent(/already found/i);

    act(() => jest.advanceTimersByTime(180_000));
    await waitFor(() => expect(screen.getByText("Time's up!")).toBeInTheDocument());
    expect(screen.getByTestId('score')).toHaveTextContent('1');
    expect(screen.getByTestId('best')).toHaveTextContent('New best for this word! Best for this word: 1 · Best overall: 1');
    expect(screen.getByTestId('encouragement')).toHaveTextContent(/^New personal best! /);
    expect(screen.getByText(/^word found of \d+ possible$/)).toBeInTheDocument();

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
  it('switches the theme and the round length, and remembers them', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('button', { name: 'Start' });
    expect(screen.getByText(/in 3 minutes/)).toBeInTheDocument();
    expect(document.documentElement.dataset['theme']).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Settings' })); // the gear closes them again
    expect(screen.queryByRole('heading', { name: 'Settings' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('radio', { name: 'Light' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Round length' }), '1');
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(document.documentElement.dataset['animations']).toBe('on');
    await user.click(screen.getByRole('switch', { name: /Animations/ }));
    expect(document.documentElement.dataset['animations']).toBe('off');
    expect(JSON.parse(localStorage.getItem('word-builder:settings') as string)).toEqual({
      theme: 'light',
      durationMinutes: 1,
      minWordLength: 3,
      animations: false,
      sound: true,
      level: 'intermediate',
      language: 'en',
    });

    await user.click(screen.getByRole('button', { name: 'Back to the game' }));
    expect(screen.getByText(/in 1 minute\./)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('timer')).toHaveTextContent('1:00');
    expect(screen.getByRole('button', { name: 'Settings' })).toBeDisabled();
  });
});

describe('App extras', () => {
  it('applies the minimum word length setting', async () => {
    jest.spyOn(Math, 'random').mockReturnValue((BIG_WORDS.indexOf('traveler') + 0.5) / BIG_WORDS.length);
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole('button', { name: 'Start' });
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Minimum word length' }), '4');
    await user.click(screen.getByRole('button', { name: 'Back to the game' }));
    expect(screen.getByText(/at least 4 letters/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start' }));
    await user.type(screen.getByRole('textbox', { name: 'Your word' }), 'ear{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Words need at least 4 letters');
  });

  it('shows the best score for the word after a round', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    jest.useFakeTimers({ doNotFake: ['setTimeout', 'queueMicrotask', 'nextTick'] });
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Start' }));
    act(() => jest.advanceTimersByTime(180_000));
    await waitFor(() => expect(screen.getByText("Time's up!")).toBeInTheDocument());
    expect(screen.getByTestId('best')).toHaveTextContent('Best for this word: 0 · Best overall: 0');
    expect(screen.getByText('Game played')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Play again' }));
    expect(JSON.parse(localStorage.getItem('word-builder:stats') as string)).toEqual({ games: 1, totalWords: 0, best: 0 });
    expect(screen.getByText('Average words')).toBeInTheDocument();
    jest.useRealTimers();
  });
});

describe('App with the big word "adoption"', () => {
  it('rejects the acronym "nato" even if the online dictionary knows it', async () => {
    jest.spyOn(Math, 'random').mockReturnValue((BIG_WORDS.indexOf('adoption') + 0.5) / BIG_WORDS.length);
    globalThis.fetch = jest.fn(() => Promise.resolve({ status: 200, json: () => Promise.resolve([]) })) as unknown as typeof fetch;
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Start' }));
    await user.type(screen.getByRole('textbox', { name: 'Your word' }), 'nato{Enter}');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Not in the dictionary'));
    expect(screen.queryByText('nato')).not.toBeInTheDocument();
    expect(screen.getByText('Your words will show up here')).toBeInTheDocument();
  });
});

describe('App daily word', () => {
  it('plays the daily word and starts a streak', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    jest.useFakeTimers({ doNotFake: ['setTimeout', 'queueMicrotask', 'nextTick'] });
    render(<App />);
    await screen.findByRole('button', { name: 'Start' });
    expect(screen.getByTestId('daily-status')).toHaveTextContent('Daily streak: 0 days');
    await user.click(screen.getByRole('button', { name: 'Daily word' }));
    const { dailyWord, dateKey } = await import('../src/utils/daily');
    const word = dailyWord(dateKey(new Date()), BIG_WORDS);
    expect(screen.getByRole('list', { name: `Word: ${word}` })).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(180_000));
    await waitFor(() => expect(screen.getByTestId('daily-streak')).toHaveTextContent('Daily word done! Streak: 1 day'));
    await user.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByTestId('daily-status')).toHaveTextContent('Done for today! Daily streak: 1 day');
    jest.useRealTimers();
  });
});

describe('App end game', () => {
  afterEach(() => jest.useRealTimers());

  it('pauses the timer while asking, then ends the round and counts it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    jest.useFakeTimers({ doNotFake: ['setTimeout', 'queueMicrotask', 'nextTick'] });
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Start' }));
    act(() => jest.advanceTimersByTime(10_000));
    expect(screen.getByRole('timer')).toHaveTextContent('2:50');
    await user.click(screen.getByRole('button', { name: 'End game' }));
    act(() => jest.advanceTimersByTime(60_000));
    expect(screen.getByRole('timer')).toHaveTextContent('2:50');
    await user.click(screen.getByRole('button', { name: 'No, keep playing' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    act(() => jest.advanceTimersByTime(5_000));
    expect(screen.getByRole('timer')).toHaveTextContent('2:45');
    await user.click(screen.getByRole('button', { name: 'End game' }));
    await user.click(screen.getByRole('button', { name: 'Yes, leave' }));
    expect(screen.getByRole('heading', { name: 'Round over!' })).toBeInTheDocument();
    // Leaving with no words isn't a played round: it is not added to the stats.
    expect(localStorage.getItem('word-builder:stats')).toBeNull();
  });
});

describe('App saved words', () => {
  afterEach(() => jest.useRealTimers());

  it('saves a missed word, shows it in My words and keeps the results behind it', async () => {
    sessionStorage.clear();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    jest.useFakeTimers({ doNotFake: ['setTimeout', 'queueMicrotask', 'nextTick'] });
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Start' }));
    act(() => jest.advanceTimersByTime(180_000));
    await waitFor(() => expect(screen.getByText("Time's up!")).toBeInTheDocument());

    const missed = within(await screen.findByRole('list', { name: 'Missed words' }));
    const word = missed.getAllByRole('listitem')[0]?.querySelector('strong')?.textContent as string;
    await user.click(missed.getByRole('button', { name: `Save ${word}` }));
    expect(screen.getByTestId('saved-count')).toHaveTextContent('1');

    await user.click(screen.getByRole('button', { name: 'My words' }));
    expect(screen.getByRole('list', { name: 'Saved words' })).toHaveTextContent(word);
    await user.click(screen.getByRole('button', { name: 'Back to the game' }));
    expect(screen.getByText("Time's up!")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Unsave ${word}` })).toBeInTheDocument();
  });
});

describe('App translation note', () => {
  it('shows the translation of an accepted word at a low level only', async () => {
    jest.spyOn(Math, 'random').mockReturnValue((BIG_WORDS.indexOf('traveler') + 0.5) / BIG_WORDS.length);
    localStorage.setItem('word-builder:settings', JSON.stringify({ level: 'beginner', language: 'en' }));
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Start' }));
    await user.type(screen.getByRole('textbox', { name: 'Your word' }), 'rare{Enter}');
    expect(await screen.findByText(/рідкісний/)).toBeInTheDocument();
  });
});

describe('App in Ukrainian', () => {
  it('is Ukrainian by default and switches to English in the settings', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole('button', { name: 'Старт' })).toBeInTheDocument();
    expect(screen.getByText(/за 3 хвилини\./)).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('uk');

    await user.click(screen.getByRole('button', { name: 'Налаштування' }));
    expect(screen.getByRole('heading', { name: 'Налаштування' })).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Мова інтерфейсу' }), 'en');
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    await user.click(screen.getByRole('button', { name: 'Back to the game' }));
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('word-builder:settings') as string)).toMatchObject({ language: 'en' });
  });

  it('shows the Ukrainian messages during a round', async () => {
    jest.spyOn(Math, 'random').mockReturnValue((BIG_WORDS.indexOf('traveler') + 0.5) / BIG_WORDS.length);
    localStorage.clear();
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole('button', { name: 'Старт' }));
    const input = screen.getByRole('textbox', { name: 'Твоє слово' });
    await user.type(input, 'ab{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Слово має бути не коротшим ніж 3 літери');
    await user.type(input, 'rare{Enter}');
    expect(screen.getByRole('list', { name: 'Знайдені слова' })).toHaveTextContent('rare');
    await user.click(screen.getByRole('button', { name: 'Завершити гру' }));
    await user.click(screen.getByRole('button', { name: 'Так, вийти' }));
    expect(screen.getByRole('heading', { name: 'Раунд завершено!' })).toBeInTheDocument();
    expect(screen.getByText(/слово знайдено з \d+ можливих/)).toBeInTheDocument();
  });
});
