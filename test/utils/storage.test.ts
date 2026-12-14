import { migrateFromSession, PERSISTENT_KEYS, persistentStorage } from '../../src/utils/storage';

describe('persistentStorage', () => {
  it('is localStorage', () => {
    expect(persistentStorage()).toBe(window.localStorage);
  });

  it('falls back to sessionStorage where localStorage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    expect(persistentStorage(blocked)).toBe(window.sessionStorage);
  });
});

describe('migrateFromSession', () => {
  it('moves old progress over once, without overwriting newer data', () => {
    sessionStorage.setItem('word-builder:stats', '{"games":2}');
    sessionStorage.setItem('word-builder:daily', '{"old":true}');
    sessionStorage.setItem('word-builder:definitions', '{}');
    localStorage.setItem('word-builder:daily', '{"new":true}');
    migrateFromSession();
    expect(localStorage.getItem('word-builder:stats')).toBe('{"games":2}');
    expect(localStorage.getItem('word-builder:daily')).toBe('{"new":true}');
    expect(sessionStorage.getItem('word-builder:stats')).toBeNull();
    expect(sessionStorage.getItem('word-builder:definitions')).toBe('{}'); // caches stay in the tab
    expect(PERSISTENT_KEYS).toContain('word-builder:settings');
  });

  it('does nothing when both are the same storage, and survives storage that throws', () => {
    sessionStorage.setItem('word-builder:stats', '1');
    migrateFromSession(sessionStorage, sessionStorage);
    expect(sessionStorage.getItem('word-builder:stats')).toBe('1');
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    expect(() => migrateFromSession(broken, localStorage)).not.toThrow();
  });
});
