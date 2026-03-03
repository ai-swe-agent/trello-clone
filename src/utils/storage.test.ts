import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { safeStorageSet } from './storage';

describe('Persistence', () => {
  beforeEach(() => {
    const mockStorage: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, value: string) => {
        mockStorage[key] = value;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should save data to localStorage successfully', () => {
    const result = safeStorageSet('test-key', JSON.stringify({ test: true }));

    expect(result).toBe(true);
    expect(localStorage.getItem('test-key')).toBeTruthy();
  });
});

describe('Persistence Error Handling', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should handle QuotaExceededError gracefully', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        const error = new DOMException('Storage quota exceeded');
        Object.defineProperty(error, 'name', { value: 'QuotaExceededError' });
        throw error;
      },
    });

    const result = safeStorageSet('key', 'value');
    expect(result).toBe(false);
  });

  it('should handle other storage errors', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('Unknown storage error');
      },
    });

    expect(() => safeStorageSet('key', 'value')).toThrow(
      'Unknown storage error'
    );
  });
});
