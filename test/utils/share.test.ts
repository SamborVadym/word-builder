import { copyText, prefersShareSheet, SHARE_URL, shareLinks, shareMessage, shareResult, shareText } from '../../src/utils/share';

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

describe('shareMessage and shareLinks', () => {
  const content = { bigWord: 'trouble', found: 9, total: 38 };

  it('leaves the link out of the message, for networks that take it separately', () => {
    expect(shareMessage(content)).not.toContain('http');
    expect(shareText(content)).toBe(`${shareMessage(content)}\nTry it: ${SHARE_URL}`);
  });

  it('builds a direct link for each network, with the text and the site address encoded', () => {
    const links = Object.fromEntries(shareLinks({ ...content, dailyStreak: 2 }).map((link) => [link.id, link]));
    expect(Object.keys(links)).toEqual(['telegram', 'whatsapp', 'viber', 'x', 'facebook', 'reddit']);
    const url = encodeURIComponent(SHARE_URL);
    expect(links['telegram']?.href).toBe(`https://t.me/share/url?url=${url}&text=${encodeURIComponent(shareMessage({ ...content, dailyStreak: 2 }))}`);
    expect(links['whatsapp']?.href).toBe(`https://wa.me/?text=${encodeURIComponent(shareText({ ...content, dailyStreak: 2 }))}`);
    expect(links['viber']?.href).toMatch(/^viber:\/\/forward\?text=/);
    expect(links['x']?.href).toContain(`https://x.com/intent/post?text=`);
    expect(links['x']?.href).toContain(`&url=${url}`);
    expect(links['facebook']?.href).toBe(`https://www.facebook.com/sharer/sharer.php?u=${url}`);
    expect(links['reddit']?.href).toBe(`https://www.reddit.com/submit?url=${url}&title=${encodeURIComponent('I found 9 of 38 words in Word Builder')}`);
  });

  it('opens web pages in a new tab and hands the app link over', () => {
    expect(shareLinks(content).map((link) => [link.id, link.newTab])).toEqual([
      ['telegram', true],
      ['whatsapp', true],
      ['viber', false],
      ['x', true],
      ['facebook', true],
      ['reddit', true],
    ]);
  });

  it('marks only Facebook as a network that needs the text pasted', () => {
    expect(shareLinks(content).filter((link) => link.pasteText).map((link) => link.id)).toEqual(['facebook']);
  });

  it('never carries anything but the big word, the score and the link', () => {
    for (const link of shareLinks(content)) expect(decodeURIComponent(link.href)).not.toMatch(/missed/i);
  });
});

describe('prefersShareSheet', () => {
  const share = () => Promise.resolve();
  it('is for touch devices that have a share sheet', () => {
    expect(prefersShareSheet({ share }, true)).toBe(true);
    expect(prefersShareSheet({ share }, false)).toBe(false);
    expect(prefersShareSheet({}, true)).toBe(false);
  });

  it('looks at the browser by default', () => {
    expect(prefersShareSheet()).toBe(false); // jsdom: no touch, no share sheet
  });
});

describe('copyText', () => {
  it('copies, and says when it cannot', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    expect(await copyText('a', { clipboard: { writeText } })).toBe('copied');
    expect(writeText).toHaveBeenCalledWith('a');
    expect(await copyText('a', {})).toBe('failed');
    expect(await copyText('a', { clipboard: { writeText: () => Promise.reject(new Error('no')) } })).toBe('failed');
  });
});
