import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatNumber,
  formatRelativeTime,
  getInitials,
  getNestedValue,
  isEmpty,
  stringToColor,
  transformText,
  truncateText,
} from '../utils/formatters';

describe('formatNumber', () => {
  it('formats integers with locale', () => {
    const result = formatNumber(1234, { decimals: 0, locale: 'en-US' });
    expect(result).toBe('1,234');
  });

  it('formats decimals', () => {
    const result = formatNumber(1234.56, { decimals: 2, locale: 'en-US' });
    expect(result).toBe('1,234.56');
  });

  it('handles zero', () => {
    expect(formatNumber(0, { decimals: 2 })).toBe('0.00');
  });

  it('formats as currency', () => {
    const result = formatNumber(99.9, { format: 'currency', currency: 'USD' });
    expect(result).toContain('99');
  });

  it('uses defaults without options', () => {
    const result = formatNumber(42);
    expect(typeof result).toBe('string');
  });
});

describe('formatDate', () => {
  it('formats a Date object', () => {
    const result = formatDate(new Date('2024-01-15'));
    expect(result).toContain('2024');
  });

  it('formats an ISO string', () => {
    const result = formatDate('2024-01-15');
    expect(result).toContain('2024');
  });

  it('returns "Invalid Date" for bad input', () => {
    expect(formatDate('not a date')).toBe('Invalid Date');
  });

  it('accepts format options', () => {
    const result = formatDate('2024-01-15', { format: 'short', locale: 'en-US' });
    expect(result).toBeTruthy();
  });
});

describe('formatRelativeTime', () => {
  it('returns now for current time', () => {
    expect(formatRelativeTime(new Date())).toBe('now');
  });

  it('returns minutes for recent past', () => {
    const past = new Date(Date.now() - 60000);
    const result = formatRelativeTime(past, 'en-US');
    expect(result).toContain('minute');
  });
});

describe('getInitials', () => {
  it('extracts initials from two words', () => {
    expect(getInitials('John Doe')).toBe('JD');
  });

  it('handles single word', () => {
    expect(getInitials('John')).toBe('J');
  });

  it('handles empty string', () => {
    expect(getInitials('')).toBe('');
  });

  it('handles multiple words', () => {
    expect(getInitials('John Michael Doe')).toBe('JD');
  });
});

describe('stringToColor', () => {
  it('returns consistent colors for same string', () => {
    expect(stringToColor('alice')).toBe(stringToColor('alice'));
  });

  it('returns a valid color string', () => {
    const color = stringToColor('test');
    expect(typeof color).toBe('string');
    expect(color).toBeTruthy();
  });

  it('returns different colors for different strings', () => {
    expect(stringToColor('alice')).not.toBe(stringToColor('bob'));
  });
});

describe('getNestedValue', () => {
  it('accesses top-level property', () => {
    expect(getNestedValue({ name: 'John' }, 'name')).toBe('John');
  });

  it('accesses nested property', () => {
    expect(getNestedValue({ user: { name: 'John' } }, 'user.name')).toBe('John');
  });

  it('returns undefined for missing path', () => {
    expect(getNestedValue({}, 'a.b.c')).toBeUndefined();
  });
});

describe('isEmpty', () => {
  it('returns true for null', () => expect(isEmpty(null)).toBe(true));
  it('returns true for undefined', () => expect(isEmpty(undefined)).toBe(true));
  it('returns true for empty string', () => expect(isEmpty('')).toBe(true));
  it('returns true for whitespace', () => expect(isEmpty('   ')).toBe(true));
  it('returns false for non-empty', () => expect(isEmpty('hello')).toBe(false));
  it('returns false for zero', () => expect(isEmpty(0)).toBe(false));
});

describe('transformText', () => {
  it('uppercases', () => {
    expect(transformText('hello', 'uppercase')).toBe('HELLO');
  });

  it('lowercases', () => {
    expect(transformText('HELLO', 'lowercase')).toBe('hello');
  });

  it('capitalizes', () => {
    expect(transformText('hello world', 'capitalize')).toBe('Hello world');
  });

  it('returns unchanged without transform', () => {
    expect(transformText('Hello')).toBe('Hello');
  });
});

describe('truncateText', () => {
  it('truncates long text', () => {
    expect(truncateText('Hello World', 5)).toBe('He...');
  });

  it('does not truncate short text', () => {
    expect(truncateText('Hello', 10)).toBe('Hello');
  });

  it('does not truncate exact length', () => {
    expect(truncateText('Hello', 5)).toBe('Hello');
  });
});
