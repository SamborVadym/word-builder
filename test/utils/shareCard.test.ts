import type { CardLayout } from '../../src/types/share';
import { CARD_HEIGHT, CARD_URL_TEXT, CARD_WIDTH, cardLayout, downloadBlob, drawCard, renderCard, shareCard, shareImage } from '../../src/utils/shareCard';

const content = { bigWord: 'trouble', found: 9, total: 38 };
const texts = (layout: CardLayout) => layout.ops.flatMap((op) => (op.kind === 'text' ? [op.text] : []));
const blob = new Blob(['png'], { type: 'image/png' });
const file = new File(['png'], 'word-builder.png', { type: 'image/png' });

describe('cardLayout', () => {
  it('is story size and shows the word, the score and the address', () => {
    const layout = cardLayout(content);
    expect([layout.width, layout.height]).toEqual([CARD_WIDTH, CARD_HEIGHT]);
    expect(CARD_WIDTH / CARD_HEIGHT).toBeCloseTo(9 / 16);
    expect(texts(layout)).toEqual(expect.arrayContaining(['T', 'R', 'O', 'U', 'B', 'L', 'E', '9', 'of 38 words', CARD_URL_TEXT]));
    expect(texts(layout).join(' ')).not.toMatch(/streak/);
  });

  it('adds the streak for the daily word', () => {
    expect(texts(cardLayout({ ...content, dailyStreak: 3 }))).toContain('Daily word, 3 day streak 🔥');
  });

  it('draws one tile per letter, inside the card, whatever the word length', () => {
    for (const bigWord of ['balance', 'directions', 'a']) {
      const rects = cardLayout({ ...content, bigWord }).ops.filter((op) => op.kind === 'rect');
      expect(rects).toHaveLength(bigWord.length);
      for (const op of rects) {
        if (op.kind !== 'rect') continue;
        expect(op.x).toBeGreaterThanOrEqual(0);
        expect(op.x + op.width).toBeLessThanOrEqual(CARD_WIDTH);
      }
    }
  });
});

const fakeContext = (withRoundRect = true) => {
  const calls: string[] = [];
  const context = {
    fillStyle: '',
    font: '',
    textAlign: 'left' as CanvasTextAlign,
    fillRect: (...args: number[]) => calls.push(`fillRect ${args.join(',')}`),
    fillText: (text: string) => calls.push(`fillText ${text}`),
    beginPath: () => calls.push('beginPath'),
    fill: () => calls.push('fill'),
    rect: () => calls.push('rect'),
    ...(withRoundRect ? { roundRect: () => calls.push('roundRect') } : {}),
  };
  return { context, calls };
};

describe('drawCard', () => {
  it('paints the background, the tiles and the text', () => {
    const { context, calls } = fakeContext();
    drawCard(context, cardLayout(content));
    expect(calls[0]).toBe(`fillRect 0,0,${CARD_WIDTH},${CARD_HEIGHT}`);
    expect(calls).toContain('roundRect');
    expect(calls).toContain('fillText 9');
    expect(context.font).toMatch(/px Arial/);
    expect(context.textAlign).toBe('center');
  });

  it('uses plain rectangles in browsers without roundRect', () => {
    const { context, calls } = fakeContext(false);
    drawCard(context, cardLayout(content));
    expect(calls).toContain('rect');
    expect(calls).not.toContain('roundRect');
  });
});

describe('renderCard', () => {
  it('makes a PNG at story size', async () => {
    const { context } = fakeContext();
    const canvas = { width: 0, height: 0, getContext: () => context, toBlob: (done: (blob: Blob | null) => void) => done(blob) };
    expect(await renderCard(content, () => canvas)).toBe(blob);
    expect([canvas.width, canvas.height]).toEqual([CARD_WIDTH, CARD_HEIGHT]);
  });

  it('rejects when there is no canvas or no image', async () => {
    const noContext = { width: 0, height: 0, getContext: () => null, toBlob: jest.fn() };
    await expect(renderCard(content, () => noContext)).rejects.toThrow('No canvas');
    const { context } = fakeContext();
    const noBlob = { width: 0, height: 0, getContext: () => context, toBlob: (done: (blob: Blob | null) => void) => done(null) };
    await expect(renderCard(content, () => noBlob)).rejects.toThrow('No image');
  });

  it('uses a real canvas element by default (jsdom has no drawing, so it fails cleanly)', async () => {
    await expect(renderCard(content)).rejects.toThrow('No canvas');
  });
});

describe('shareImage', () => {
  const createFile = () => file;

  it('shares the picture through the share sheet where files are supported', async () => {
    const share = jest.fn(() => Promise.resolve());
    const download = jest.fn();
    const target = { share, canShare: () => true };
    expect(await shareImage(blob, { target, download, createFile })).toBe('shared');
    expect(share).toHaveBeenCalledWith({ title: 'Word Builder', files: [file] });
    expect(download).not.toHaveBeenCalled();
  });

  it('does not download when the player closes the sheet', async () => {
    const download = jest.fn();
    const target = { share: () => Promise.reject(new DOMException('x', 'AbortError')), canShare: () => true };
    expect(await shareImage(blob, { target, download, createFile })).toBe('cancelled');
    expect(download).not.toHaveBeenCalled();
  });

  it('downloads where files cannot be shared, or when the sheet breaks', async () => {
    const download = jest.fn();
    expect(await shareImage(blob, { target: {}, download, createFile })).toBe('downloaded');
    expect(await shareImage(blob, { target: { share: () => Promise.resolve(), canShare: () => false }, download, createFile })).toBe('downloaded');
    const broken = { share: () => Promise.reject(new Error('NotAllowedError')), canShare: () => true };
    expect(await shareImage(blob, { target: broken, download, createFile })).toBe('downloaded');
    expect(download).toHaveBeenCalledTimes(3);
  });

  it('fails when even the download does not work', async () => {
    const download = () => {
      throw new Error('blocked');
    };
    expect(await shareImage(blob, { target: {}, download, createFile })).toBe('failed');
  });

  it('builds a PNG file by default', async () => {
    const download = jest.fn();
    expect(await shareImage(blob, { target: {}, download })).toBe('downloaded');
  });
});

describe('shareCard', () => {
  it('renders and shares', async () => {
    const download = jest.fn();
    expect(await shareCard(content, { render: () => Promise.resolve(blob), target: {}, download })).toBe('downloaded');
    expect(download).toHaveBeenCalledWith(blob);
  });

  it('fails when the picture cannot be made', async () => {
    expect(await shareCard(content, { render: () => Promise.reject(new Error('no canvas')) })).toBe('failed');
  });
});

describe('downloadBlob', () => {
  it('clicks a temporary download link and cleans up', () => {
    const urls = { createObjectURL: jest.fn(() => 'blob:x'), revokeObjectURL: jest.fn() };
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    downloadBlob(blob, document, urls);
    expect(click).toHaveBeenCalled();
    expect(urls.revokeObjectURL).toHaveBeenCalledWith('blob:x');
    expect(document.querySelector('a[download]')).toBeNull();
    click.mockRestore();
  });

  it('uses the browser by default', () => {
    Object.assign(URL, { createObjectURL: jest.fn(() => 'blob:y'), revokeObjectURL: jest.fn() });
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    downloadBlob(blob);
    expect(click).toHaveBeenCalled();
    click.mockRestore();
  });
});
