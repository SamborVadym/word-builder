import {
  advanceStreak,
  dailyStatus,
  dailyWord,
  dateKey,
  EMPTY_STREAK,
  previousDay,
  readStreak,
  recordDaily,
} from '../../src/utils/daily';

const words = ['absolute', 'bedroom', 'calendar', 'children', 'computer'];

describe('dateKey and previousDay', () => {
  it('uses the local calendar day', () => {
    expect(dateKey(new Date(2026, 11, 4, 23, 59))).toBe('2026-12-04');
  });
  it('goes back across months and years', () => {
    expect(previousDay('2026-12-14')).toBe('2026-12-13');
    expect(previousDay('2026-03-01')).toBe('2026-02-28');
    expect(previousDay('2027-01-01')).toBe('2026-12-31');
  });
});

describe('dailyWord', () => {
  it('is the same word all day and for everyone', () => {
    expect(dailyWord('2026-12-14', words)).toBe(dailyWord('2026-12-14', [...words]));
    expect(words).toContain(dailyWord('2026-12-14', words));
  });
  it('changes from day to day', () => {
    const month = Array.from({ length: 31 }, (_, i) => dailyWord(`2026-12-${String(i + 1).padStart(2, '0')}`, words));
    expect(new Set(month).size).toBe(words.length);
  });
  it('needs words', () => {
    expect(() => dailyWord('2026-12-14', [])).toThrow('empty');
  });
});

describe('streak', () => {
  it('starts at one, grows on the next day, starts over after a gap', () => {
    const first = advanceStreak(EMPTY_STREAK, '2026-12-13');
    expect(first).toEqual({ lastDate: '2026-12-13', streak: 1 });
    expect(advanceStreak(first, '2026-12-13')).toEqual(first);
    const second = advanceStreak(first, '2026-12-14');
    expect(second).toEqual({ lastDate: '2026-12-14', streak: 2 });
    expect(advanceStreak(second, '2026-12-16')).toEqual({ lastDate: '2026-12-16', streak: 1 });
  });

  it('shows a streak only while yesterday or today was played', () => {
    const streak = { lastDate: '2026-12-13', streak: 4 };
    expect(dailyStatus(streak, '2026-12-13')).toEqual({ streak: 4, playedToday: true });
    expect(dailyStatus(streak, '2026-12-14')).toEqual({ streak: 4, playedToday: false });
    expect(dailyStatus(streak, '2026-12-15')).toEqual({ streak: 0, playedToday: false });
    expect(dailyStatus(EMPTY_STREAK, '2026-12-15')).toEqual({ streak: 0, playedToday: false });
  });

  it('is kept in sessionStorage', () => {
    expect(readStreak()).toEqual(EMPTY_STREAK);
    recordDaily('2026-12-13');
    expect(recordDaily('2026-12-14')).toEqual({ lastDate: '2026-12-14', streak: 2 });
    expect(JSON.parse(sessionStorage.getItem('word-builder:daily') as string)).toEqual({ lastDate: '2026-12-14', streak: 2 });
  });

  it('ignores corrupt storage and survives storage that throws', () => {
    sessionStorage.setItem('word-builder:daily', '{oops');
    expect(readStreak()).toEqual(EMPTY_STREAK);
    sessionStorage.setItem('word-builder:daily', '3');
    expect(readStreak()).toEqual(EMPTY_STREAK);
    sessionStorage.setItem('word-builder:daily', JSON.stringify({ lastDate: '2026-12-13', streak: 0 }));
    expect(readStreak()).toEqual(EMPTY_STREAK);
    sessionStorage.setItem('word-builder:daily', JSON.stringify({ lastDate: 5, streak: 2 }));
    expect(readStreak()).toEqual(EMPTY_STREAK);
    const broken = {
      getItem: () => null,
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    expect(recordDaily('2026-12-14', broken)).toEqual({ lastDate: '2026-12-14', streak: 1 });
  });
});
