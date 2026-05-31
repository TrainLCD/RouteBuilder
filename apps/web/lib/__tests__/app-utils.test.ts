import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { todayIso, defaultLang, sanitizeRoutes } from '../app-utils';

// ---------------------------------------------------------------------------
// todayIso
// ---------------------------------------------------------------------------

describe('todayIso', () => {
  it('returns a string in YYYY-MM-DD format', () => {
    const result = todayIso();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('returns exactly 10 characters', () => {
    expect(todayIso()).toHaveLength(10);
  });

  it('reflects the current date', () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const expected = `${year}-${month}-${day}`;
    expect(todayIso()).toBe(expected);
  });

  it('uses a fixed date when Date is mocked', () => {
    const fixed = new Date('2024-03-15T12:00:00.000Z');
    vi.useFakeTimers();
    vi.setSystemTime(fixed);
    try {
      const year = fixed.getFullYear();
      const month = String(fixed.getMonth() + 1).padStart(2, '0');
      const day = String(fixed.getDate()).padStart(2, '0');
      const expected = `${year}-${month}-${day}`;
      expect(todayIso()).toBe(expected);
    } finally {
      vi.useRealTimers();
    }
  });

  it('handles year boundary correctly (Dec 31)', () => {
    vi.useFakeTimers();
    const fixed = new Date('2023-12-31T23:59:59.999Z');
    vi.setSystemTime(fixed);
    try {
      const year = fixed.getFullYear();
      const month = String(fixed.getMonth() + 1).padStart(2, '0');
      const day = String(fixed.getDate()).padStart(2, '0');
      const expected = `${year}-${month}-${day}`;
      expect(todayIso()).toBe(expected);
    } finally {
      vi.useRealTimers();
    }
  });

  it('handles year boundary correctly (Jan 01)', () => {
    vi.useFakeTimers();
    const fixed = new Date('2024-01-01T00:00:00.000Z');
    vi.setSystemTime(fixed);
    try {
      const year = fixed.getFullYear();
      const month = String(fixed.getMonth() + 1).padStart(2, '0');
      const day = String(fixed.getDate()).padStart(2, '0');
      const expected = `${year}-${month}-${day}`;
      expect(todayIso()).toBe(expected);
    } finally {
      vi.useRealTimers();
    }
  });
});

// ---------------------------------------------------------------------------
// defaultLang
// ---------------------------------------------------------------------------

describe('defaultLang', () => {
  it('returns "ja"', () => {
    expect(defaultLang()).toBe('ja');
  });

  it('returns a string', () => {
    expect(typeof defaultLang()).toBe('string');
  });

  it('is stable across multiple calls', () => {
    expect(defaultLang()).toBe(defaultLang());
  });

  it('is not "en"', () => {
    expect(defaultLang()).not.toBe('en');
  });
});

// ---------------------------------------------------------------------------
// sanitizeRoutes
// ---------------------------------------------------------------------------

describe('sanitizeRoutes', () => {
  // --- Non-array inputs ---

  it('returns [] for null', () => {
    expect(sanitizeRoutes(null)).toEqual([]);
  });

  it('returns [] for undefined', () => {
    expect(sanitizeRoutes(undefined)).toEqual([]);
  });

  it('returns [] for a number', () => {
    expect(sanitizeRoutes(42)).toEqual([]);
  });

  it('returns [] for a string', () => {
    expect(sanitizeRoutes('routes')).toEqual([]);
  });

  it('returns [] for a plain object', () => {
    expect(sanitizeRoutes({ stations: [1, 2] })).toEqual([]);
  });

  it('returns [] for a boolean', () => {
    expect(sanitizeRoutes(true)).toEqual([]);
  });

  it('returns [] for an empty array', () => {
    expect(sanitizeRoutes([])).toEqual([]);
  });

  // --- Malformed array entries ---

  it('drops null entries', () => {
    expect(sanitizeRoutes([null])).toEqual([]);
  });

  it('drops undefined entries', () => {
    expect(sanitizeRoutes([undefined])).toEqual([]);
  });

  it('drops primitive entries (number)', () => {
    expect(sanitizeRoutes([42])).toEqual([]);
  });

  it('drops primitive entries (string)', () => {
    expect(sanitizeRoutes(['route'])).toEqual([]);
  });

  it('drops entries with no stations field', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', updated: '2024-01-01' }])).toEqual([]);
  });

  it('drops entries where stations is not an array', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', stations: 'not-array', updated: '2024-01-01' }])).toEqual([]);
  });

  it('drops entries where stations contains a string element', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', stations: ['1', '2'], updated: '2024-01-01' }])).toEqual([]);
  });

  it('drops entries where stations contains Infinity', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', stations: [Infinity], updated: '2024-01-01' }])).toEqual([]);
  });

  it('drops entries where stations contains -Infinity', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', stations: [-Infinity], updated: '2024-01-01' }])).toEqual([]);
  });

  it('drops entries where stations contains NaN', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', stations: [NaN], updated: '2024-01-01' }])).toEqual([]);
  });

  it('drops entries where stations contains null', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', stations: [null], updated: '2024-01-01' }])).toEqual([]);
  });

  it('drops entries where stations is null', () => {
    expect(sanitizeRoutes([{ id: 'r1', name: 'Route', stations: null, updated: '2024-01-01' }])).toEqual([]);
  });

  // --- Valid entries ---

  it('keeps a valid route with numeric stations', () => {
    const input = [{ id: 'r1', name: 'Route A', stations: [100, 200, 300], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result).toHaveLength(1);
    expect(result[0].stations).toEqual([100, 200, 300]);
    expect(result[0].id).toBe('r1');
  });

  it('keeps a valid route with an empty stations array', () => {
    const input = [{ id: 'r1', name: 'Empty route', stations: [], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result).toHaveLength(1);
    expect(result[0].stations).toEqual([]);
  });

  it('preserves extra properties from valid entries', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1, 2], updated: '2024-06-01', color: '#ff0000' }];
    const result = sanitizeRoutes(input);
    expect(result[0].color).toBe('#ff0000');
    expect(result[0].name).toBe('Route');
    expect(result[0].updated).toBe('2024-06-01');
  });

  it('processes multiple entries, keeping valid and dropping invalid', () => {
    const input = [
      { id: 'r1', name: 'Good', stations: [1, 2], updated: '2024-01-01' },
      { id: 'r2', name: 'Bad', stations: ['a', 'b'], updated: '2024-01-01' },
      null,
      { id: 'r3', name: 'Also Good', stations: [3, 4], updated: '2024-01-01' },
    ];
    const result = sanitizeRoutes(input);
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('r1');
    expect(result[1].id).toBe('r3');
  });

  // --- passing field handling ---

  it('keeps passing values that are in stations', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1, 2, 3], passing: [2], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toEqual([2]);
  });

  it('drops passing values not in stations', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1, 2, 3], passing: [99], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toBeUndefined();
  });

  it('filters out non-numeric passing values', () => {
    const input = [
      { id: 'r1', name: 'Route', stations: [1, 2, 3], passing: ['2', null, 1], updated: '2024-01-01' },
    ];
    const result = sanitizeRoutes(input);
    // '2' is string (filtered), null is filtered; only 1 passes (numeric and in stations)
    expect(result[0].passing).toEqual([1]);
  });

  it('drops the passing field entirely when all passing values are invalid', () => {
    const input = [
      { id: 'r1', name: 'Route', stations: [1, 2, 3], passing: ['x', 99], updated: '2024-01-01' },
    ];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toBeUndefined();
  });

  it('drops the passing field when passing is an empty array', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1, 2], passing: [], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toBeUndefined();
  });

  it('drops the passing field when passing contains only Infinity', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1, 2], passing: [Infinity], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toBeUndefined();
  });

  it('drops the passing field when passing contains only NaN', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1, 2], passing: [NaN], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toBeUndefined();
  });

  it('omits the passing field when no passing key exists on the route', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1, 2], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    // passing should be undefined (not present)
    expect(Object.prototype.hasOwnProperty.call(result[0], 'passing') ? result[0].passing : undefined)
      .toBeUndefined();
  });

  it('keeps multiple valid passing values', () => {
    const input = [
      { id: 'r1', name: 'Route', stations: [1, 2, 3, 4], passing: [2, 3], updated: '2024-01-01' },
    ];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toEqual([2, 3]);
  });

  it('keeps only the passing values that are in stations when there is a mix', () => {
    const input = [
      { id: 'r1', name: 'Route', stations: [10, 20, 30], passing: [10, 99, 20], updated: '2024-01-01' },
    ];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toEqual([10, 20]);
  });

  it('ignores non-array passing field (treats as no passing)', () => {
    const input = [
      { id: 'r1', name: 'Route', stations: [1, 2], passing: 'invalid', updated: '2024-01-01' },
    ];
    const result = sanitizeRoutes(input);
    expect(result[0].passing).toBeUndefined();
  });

  // --- Return type invariants ---

  it('always returns an array', () => {
    expect(Array.isArray(sanitizeRoutes(null))).toBe(true);
    expect(Array.isArray(sanitizeRoutes([]))).toBe(true);
    expect(Array.isArray(sanitizeRoutes([{ id: 'r1', name: 'X', stations: [1], updated: '2024-01-01' }]))).toBe(true);
  });

  it('every returned route has a numeric-only stations array', () => {
    const input = [
      { id: 'r1', name: 'Good', stations: [1, 2, 3], updated: '2024-01-01' },
      { id: 'r2', name: 'Good2', stations: [], updated: '2024-01-01' },
    ];
    const result = sanitizeRoutes(input);
    for (const route of result) {
      expect(Array.isArray(route.stations)).toBe(true);
      for (const s of route.stations) {
        expect(typeof s).toBe('number');
        expect(Number.isFinite(s)).toBe(true);
      }
    }
  });

  // --- Regression / boundary cases ---

  it('handles deeply nested non-route object gracefully', () => {
    const input = [{ nested: { stations: [1, 2] } }];
    // `stations` is not directly on the object at the root level — but wait,
    // the object is { nested: { stations: [1, 2] } }, so (r as Route).stations is undefined.
    expect(sanitizeRoutes(input)).toEqual([]);
  });

  it('is not mutated by reference — original array entries are not modified', () => {
    const original = { id: 'r1', name: 'Route', stations: [1, 2], updated: '2024-01-01' };
    sanitizeRoutes([original]);
    expect(original.stations).toEqual([1, 2]);
  });

  it('returns a new array (not the same reference)', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [1], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result).not.toBe(input);
  });

  it('handles a large stations array', () => {
    const stations = Array.from({ length: 1000 }, (_, i) => i + 1);
    const input = [{ id: 'r-big', name: 'Long Route', stations, updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result).toHaveLength(1);
    expect(result[0].stations).toHaveLength(1000);
  });

  it('treats 0 as a valid station id (finite numeric)', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [0, 1], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result).toHaveLength(1);
    expect(result[0].stations).toEqual([0, 1]);
  });

  it('treats negative station ids as valid (finite numeric)', () => {
    const input = [{ id: 'r1', name: 'Route', stations: [-1, 2], updated: '2024-01-01' }];
    const result = sanitizeRoutes(input);
    expect(result).toHaveLength(1);
    expect(result[0].stations).toEqual([-1, 2]);
  });
});