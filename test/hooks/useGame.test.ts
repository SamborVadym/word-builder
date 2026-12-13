import { act, renderHook } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';
import { useGame } from '../../src/hooks/useGame';

const dictionary = new Set(['tea', 'ear', 'heart']);
const options = { dictionary, bigWords: ['teacher'], durationSeconds: 5 };

const change = (value: string) => ({ target: { value } }) as ChangeEvent<HTMLInputElement>;
const submit = { preventDefault: jest.fn() } as unknown as FormEvent;

describe('useGame', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('starts idle', () => {
    const { result } = renderHook(() => useGame(options));
    expect(result.current.phase).toBe('idle');
    expect(result.current.remaining).toBe(5);
  });

  it('plays a round: accepts, rejects, then finishes when time runs out', () => {
    const { result } = renderHook(() => useGame(options));
    act(() => result.current.start());
    expect(result.current.phase).toBe('playing');
    expect(result.current.bigWord).toBe('teacher');

    act(() => result.current.handleChange(change('TEA')));
    expect(result.current.input).toBe('tea');
    act(() => result.current.handleSubmit(submit));
    expect(result.current.words).toEqual(['tea']);
    expect(result.current.input).toBe('');

    act(() => result.current.handleChange(change('tea')));
    act(() => result.current.handleSubmit(submit));
    expect(result.current.error).toBe('duplicate');
    act(() => result.current.handleChange(change('t')));
    expect(result.current.error).toBeNull();

    act(() => jest.advanceTimersByTime(5000));
    expect(result.current.phase).toBe('finished');
    expect(result.current.words).toEqual(['tea']);
  });

  it('tells the player when characters other than a-z were typed', () => {
    const { result } = renderHook(() => useGame(options));
    act(() => result.current.start());
    act(() => result.current.handleChange(change('кфкє')));
    expect(result.current.input).toBe('');
    expect(result.current.error).toBe('non-english');
    act(() => result.current.handleChange(change('r')));
    expect(result.current.error).toBeNull();
  });

  it('ignores an empty submit', () => {
    const { result } = renderHook(() => useGame(options));
    act(() => result.current.start());
    act(() => result.current.handleSubmit(submit));
    expect(result.current.error).toBeNull();
    expect(result.current.words).toEqual([]);
  });

  it('resets back to idle', () => {
    const { result } = renderHook(() => useGame(options));
    act(() => result.current.start());
    act(() => result.current.handleChange(change('te')));
    act(() => result.current.reset());
    expect(result.current.phase).toBe('idle');
    expect(result.current.input).toBe('');
  });

  it('uses the defaults when options are omitted', () => {
    const { result } = renderHook(() => useGame({ dictionary }));
    expect(result.current.remaining).toBe(180);
    act(() => result.current.start());
    expect(result.current.bigWord).toMatch(/^[a-z]{7,9}$/);
  });
});
