import { SHARE_URL, shareResult, shareText } from '../../src/utils/share';

describe('shareText', () => {
  it('says the word, the score and where to play', () => {
    expect(shareText({ bigWord: 'trouble', found: 9, total: 38 })).toBe(
      `Word Builder 🧩\nWord: TROUBLE\nI found 9 of 38 words!\nTry it: ${SHARE_URL}`,
    );
  });

  it('adds the streak for the daily word', () => {
    expect(shareText({ bigWord: 'trouble', found: 9, total: 38, dailyStreak: 3 })).toContain(
      'Word: TROUBLE\nDaily word, 3 day streak 🔥\nI found 9 of 38 words!',
    );
  });

  it('never lists any word the player found or missed, only the big word', () => {
    const text = shareText({ bigWord: 'trouble', found: 1, total: 20 });
    expect(text.split('\n')).toHaveLength(4);
  });
});

describe('shareResult', () => {
  const abort = () => new DOMException('closed', 'AbortError');

  it('opens the share sheet when there is one', async () => {
    const share = jest.fn(() => Promise.resolve());
    expect(await shareResult('hello', { share })).toBe('shared');
    expect(share).toHaveBeenCalledWith({ title: 'Word Builder', text: 'hello' });
  });

  it('does not copy when the player closes the share sheet', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    expect(await shareResult('hello', { share: () => Promise.reject(abort()), clipboard: { writeText } })).toBe('cancelled');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('copies to the clipboard where there is no share sheet', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    expect(await shareResult('hello', { clipboard: { writeText } })).toBe('copied');
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('copies when the share sheet breaks for another reason', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    const share = () => Promise.reject(new Error('NotAllowedError'));
    expect(await shareResult('hello', { share, clipboard: { writeText } })).toBe('copied');
  });

  it('reports a failure when nothing works', async () => {
    expect(await shareResult('hello', {})).toBe('failed');
    expect(await shareResult('hello', { clipboard: { writeText: () => Promise.reject(new Error('denied')) } })).toBe('failed');
  });

  it('uses the browser by default', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    expect(await shareResult('hi')).toBe('copied');
    Reflect.deleteProperty(navigator, 'clipboard');
  });
});
