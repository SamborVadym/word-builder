import { renderHook } from '@testing-library/react';
import { useDailyStreak } from '../../src/hooks/useDailyStreak';

describe('useDailyStreak', () => {
  it('counts a finished daily round once, and ignores random rounds', () => {
    localStorage.setItem('word-builder:daily', JSON.stringify({ lastDate: '2026-12-13', streak: 2 }));
    const now = () => new Date(2026, 11, 14, 10);
    const { result, rerender } = renderHook((props) => useDailyStreak({ ...props, now }), {
      initialProps: { finished: false, daily: false },
    });
    expect(result.current).toMatchObject({ streak: 2, playedToday: false });
    rerender({ finished: true, daily: false });
    expect(result.current).toMatchObject({ streak: 2, playedToday: false });
    rerender({ finished: false, daily: true });
    rerender({ finished: true, daily: true });
    expect(result.current).toMatchObject({ streak: 3, playedToday: true });
    rerender({ finished: false, daily: false });
    rerender({ finished: true, daily: true });
    expect(result.current).toMatchObject({ streak: 3, playedToday: true });
  });

  it('uses the real date by default', () => {
    const { result } = renderHook(() => useDailyStreak({ finished: false, daily: false }));
    expect(result.current).toMatchObject({ streak: 0, playedToday: false });
  });
});
