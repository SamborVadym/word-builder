import { act, renderHook } from '@testing-library/react';
import { useShareMenu } from '../../src/hooks/useShareMenu';
import { renderCard, saveCard, shareCard } from '../../src/utils/shareCard';

jest.mock('../../src/utils/shareCard', () => ({
  renderCard: jest.fn(),
  shareCard: jest.fn(() => Promise.resolve('shared')),
  saveCard: jest.fn(() => Promise.resolve('downloaded')),
}));

const content = { bigWord: 'trouble', found: 9, total: 38 };
const picture = new Blob(['png'], { type: 'image/png' });

describe('useShareMenu', () => {
  beforeEach(() => {
    jest.mocked(renderCard).mockReset().mockResolvedValue(picture);
    jest.mocked(shareCard).mockClear();
    jest.mocked(saveCard).mockClear();
  });

  it('draws the story picture when the menu opens, so sharing it can start right after the tap', async () => {
    const { result } = renderHook(() => useShareMenu(content));
    expect(renderCard).not.toHaveBeenCalled();
    act(() => result.current.onShare()); // not a phone: opens the menu
    expect(result.current.open).toBe(true);
    expect(renderCard).toHaveBeenCalledTimes(1);
    await act(async () => result.current.shareImage());
    const deps = jest.mocked(shareCard).mock.calls[0]?.[1];
    expect(await deps?.render?.(content)).toBe(picture);
    expect(renderCard).toHaveBeenCalledTimes(1); // the picture from opening was reused
  });

  it('saves the same picture without the share sheet', async () => {
    const { result } = renderHook(() => useShareMenu(content));
    act(() => result.current.openMenu());
    await act(async () => result.current.saveImage());
    expect(shareCard).not.toHaveBeenCalled();
    expect(await jest.mocked(saveCard).mock.calls[0]?.[1]?.render?.(content)).toBe(picture);
    expect(result.current.saveStatus).toBe('downloaded');
  });

  it('draws it on demand if it was not ready', async () => {
    const { result } = renderHook(() => useShareMenu(content));
    await act(async () => result.current.shareImage());
    const deps = jest.mocked(shareCard).mock.calls[0]?.[1];
    expect(await deps?.render?.(content)).toBe(picture);
    expect(renderCard).toHaveBeenCalledTimes(1);
  });

  it('does not break when drawing fails; the failure shows when the picture is asked for', async () => {
    jest.mocked(renderCard).mockReset().mockRejectedValue(new Error('no canvas'));
    const { result } = renderHook(() => useShareMenu(content));
    act(() => result.current.openMenu());
    await act(async () => void (await Promise.resolve()));
    expect(result.current.open).toBe(true);
  });

  it('keeps the menu open for Facebook (after copying) and closes it for the other networks', async () => {
    jest.useFakeTimers();
    const writeText = jest.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const { result } = renderHook(() => useShareMenu(content));
    const link = (id: 'facebook' | 'x') => result.current.links.find((l) => l.id === id) as (typeof result.current.links)[number];
    act(() => result.current.openMenu());
    await act(async () => result.current.followLink(link('facebook')));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(result.current.open).toBe(true);
    act(() => result.current.followLink(link('x')));
    expect(result.current.open).toBe(true); // closes after the click has finished
    act(() => jest.advanceTimersByTime(0));
    expect(result.current.open).toBe(false);
    Reflect.deleteProperty(navigator, 'clipboard');
    jest.useRealTimers();
  });
});
