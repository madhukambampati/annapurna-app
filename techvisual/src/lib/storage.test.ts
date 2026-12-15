import { describe, expect, it } from 'vitest';
import { createSafeStorage } from './storage';

const throwing = {
  getItem() { throw new Error('SecurityError'); },
  setItem() { throw new Error('QuotaExceededError'); },
  removeItem() { throw new Error('SecurityError'); },
} as unknown as Storage;

describe('createSafeStorage', () => {
  it('round-trips values when storage works', () => {
    const s = createSafeStorage(() => window.localStorage);
    expect(s.set('k', 'v')).toBe(true);
    expect(s.get('k')).toBe('v');
    expect(s.remove('k')).toBe(true);
    expect(s.get('k')).toBeNull();
  });

  it('never throws when storage throws', () => {
    const s = createSafeStorage(() => throwing);
    expect(s.get('k')).toBeNull();
    expect(s.set('k', 'v')).toBe(false);
    expect(s.remove('k')).toBe(false);
  });

  it('copes with storage being absent', () => {
    const s = createSafeStorage(() => undefined);
    expect(s.get('k')).toBeNull();
    expect(s.set('k', 'v')).toBe(false);
    expect(s.remove('k')).toBe(false);
  });

  it('checks readback when a browser silently ignores writes or removals', () => {
    const s = createSafeStorage(() => ({
      getItem: () => 'existing',
      setItem() {},
      removeItem() {},
    } as unknown as Storage));
    expect(s.set('k', 'different')).toBe(false);
    expect(s.remove('k')).toBe(false);
  });

  it('does not overwrite an unreadable record', () => {
    let previous = 'saved';
    const s = createSafeStorage(() => ({
      getItem: throwing.getItem,
      setItem(_key: string, value: string) { previous = value; },
    } as unknown as Storage));
    expect(s.set('k', 'different')).toBe(false);
    expect(previous).toBe('saved');
  });
});
