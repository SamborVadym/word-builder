import { act, renderHook } from '@testing-library/react';
import { useShare } from '../../src/hooks/useShare';

describe('useShare', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows "copied" for a moment, then goes quiet', async () => {
    const share = jest.fn(() => Promise.resolve('copied' as const));
    const { result } = renderHook(() => useShare('text', share));
    expect(result.current.status).toBe('idle');
    await act(() => result.current.onShare());
    expect(share).toHaveBeenCalledWith('text');
    expect(result.current.status).toBe('copied');
    act(() => jest.advanceTimersByTime(2500));
    expect(result.current.status).toBe('idle');
  });

  it('shows a failure the same way', async () => {
    const { result } = renderHook(() => useShare('text', () => Promise.resolve('failed')));
    await act(() => result.current.onShare());
    expect(result.current.status).toBe('failed');
  });

  it('says nothing after the share sheet was used or closed', async () => {
    let outcome: 'shared' | 'cancelled' = 'shared';
    const { result } = renderHook(() => useShare('text', () => Promise.resolve(outcome)));
    await act(() => result.current.onShare());
    expect(result.current.status).toBe('idle');
    outcome = 'cancelled';
    await act(() => result.current.onShare());
    expect(result.current.status).toBe('idle');
  });

  it('restarts the timer when pressed again, and stops it on unmount', async () => {
    const { result, unmount } = renderHook(() => useShare('text', () => Promise.resolve('copied')));
    await act(() => result.current.onShare());
    act(() => jest.advanceTimersByTime(2000));
    await act(() => result.current.onShare());
    act(() => jest.advanceTimersByTime(2000));
    expect(result.current.status).toBe('copied');
    unmount();
    expect(jest.getTimerCount()).toBe(0);
  });
});
