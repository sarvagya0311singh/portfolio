import { afterEach, describe, expect, it, vi } from 'vitest';
import { safeStorage } from './useLocalStorage';

describe('safeStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('round-trips a value', () => {
    expect(safeStorage.set('k', 'v')).toBe(true);
    expect(safeStorage.get('k')).toBe('v');
    expect(safeStorage.remove('k')).toBe(true);
    expect(safeStorage.get('k')).toBeNull();
  });

  it('does not throw when setItem throws (private mode / quota)', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });
    expect(() => safeStorage.set('k', 'v')).not.toThrow();
    expect(safeStorage.set('k', 'v')).toBe(false);
  });

  it('does not throw when getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => safeStorage.get('k')).not.toThrow();
    expect(safeStorage.get('k')).toBeNull();
  });

  it('does not throw when removeItem throws', () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(safeStorage.remove('k')).toBe(false);
  });
});
