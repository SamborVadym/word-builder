import { act, renderHook } from '@testing-library/react';
import { useCountdown } from '../../src/hooks/useCountdown';

describe('useCountdown', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows the full duration while inactive', () => {
    const { result } = renderHook(() => useCountdown(10, false, jest.fn()));
    expect(result.current).toBe(10);
  });

  it('counts down and calls onComplete at zero', () => {
    const onComplete = jest.fn();
    const { result } = renderHook(({ active }) => useCountdown(3, active, onComplete), {
      initialProps: { active: true },
    });
    act(() => jest.advanceTimersByTime(1000));
    expect(result.current).toBe(2);
    expect(onComplete).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(2000));
    expect(result.current).toBe(0);
    expect(onComplete).toHaveBeenCalled();
  });

  it('resets when it stops being active', () => {
    const { result, rerender } = renderHook(({ active }) => useCountdown(5, active, jest.fn()), {
      initialProps: { active: true },
    });
    act(() => jest.advanceTimersByTime(2000));
    expect(result.current).toBe(3);
    rerender({ active: false });
    expect(result.current).toBe(5);
  });
});
