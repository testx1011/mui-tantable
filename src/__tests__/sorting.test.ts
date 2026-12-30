import { describe, it, expect } from 'vitest';
import { alphanumericSort, booleanSort, dateSort, numberSort, textSort } from '../utils/sorting';
import type { Row } from '@tanstack/react-table';

function makeRow(value: unknown): Row<unknown> {
  return {
    getValue: () => value,
    original: value,
    index: 0,
    id: '0',
  } as unknown as Row<unknown>;
}

describe('numberSort', () => {
  it('sorts ascending', () => {
    expect(numberSort(makeRow(1), makeRow(2), 'col')).toBeLessThan(0);
  });

  it('sorts descending', () => {
    expect(numberSort(makeRow(2), makeRow(1), 'col')).toBeGreaterThan(0);
  });

  it('handles equal values', () => {
    expect(numberSort(makeRow(5), makeRow(5), 'col')).toBe(0);
  });

  it('handles NaN values', () => {
    expect(numberSort(makeRow(NaN), makeRow(1), 'col')).toBeGreaterThan(0);
  });
});

describe('textSort', () => {
  it('sorts alphabetically', () => {
    expect(textSort(makeRow('apple'), makeRow('banana'), 'col')).toBeLessThan(0);
  });

  it('sorts reverse alphabetically', () => {
    expect(textSort(makeRow('banana'), makeRow('apple'), 'col')).toBeGreaterThan(0);
  });

  it('handles equal strings', () => {
    expect(textSort(makeRow('same'), makeRow('same'), 'col')).toBe(0);
  });

  it('is case insensitive', () => {
    expect(textSort(makeRow('Apple'), makeRow('apple'), 'col')).toBe(0);
  });
});

describe('dateSort', () => {
  it('sorts dates chronologically', () => {
    expect(
      dateSort(makeRow(new Date('2023-01-01')), makeRow(new Date('2024-01-01')), 'col'),
    ).toBeLessThan(0);
  });

  it('handles string dates', () => {
    expect(dateSort(makeRow('2023-01-01'), makeRow('2024-01-01'), 'col')).toBeLessThan(0);
  });
});

describe('booleanSort', () => {
  it('sorts false before true', () => {
    expect(booleanSort(makeRow(false), makeRow(true), 'col')).toBeLessThan(0);
  });

  it('handles truthy/falsy values', () => {
    expect(booleanSort(makeRow(0), makeRow(1), 'col')).toBeLessThan(0);
  });
});

describe('alphanumericSort', () => {
  it('sorts strings with numbers naturally', () => {
    // "item2" should come before "item10"
    expect(alphanumericSort(makeRow('item2'), makeRow('item10'), 'col')).toBeLessThan(0);
  });

  it('sorts pure numbers as numbers', () => {
    expect(alphanumericSort(makeRow('100'), makeRow('20'), 'col')).toBeGreaterThan(0);
  });
});
