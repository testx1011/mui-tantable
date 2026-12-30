import { describe, it, expect } from 'vitest';
import { createTable, getCoreRowModel } from '@tanstack/react-table';
import { filterRows } from '../components/table/filterRows';
import { matchesSearch, smartFilter } from '../utils/filters';
import type { FilterValue } from '../utils/filters';

function makeRow(value: unknown) {
  return {
    getValue: () => value,
    original: value,
    index: 0,
    id: '0',
  } as unknown as import('@tanstack/react-table').Row<unknown>;
}

it('combines column filters with OR while keeping global search independent', () => {
  const state = {
    filterLinkOperator: 'or',
    columnFilters: [
      { id: 'name', value: 'jose' },
      { id: 'role', value: 'admin' },
    ],
    globalFilter: '',
  };
  const table = createTable({
    data: [
      { name: 'José', role: 'User' },
      { name: 'Jane', role: 'Admin' },
      { name: 'Bob', role: 'User' },
    ],
    columns: [{ accessorKey: 'name' }, { accessorKey: 'role' }],
    defaultColumn: { filterFn: smartFilter },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: filterRows,
    globalFilterFn: matchesSearch,
    state,
    onStateChange: () => {},
    renderFallbackValue: null,
  });
  const names = () => table.getFilteredRowModel().rows.map((row) => row.original.name);
  expect(names()).toEqual(['José', 'Jane']);
  table.setOptions((prev) => ({ ...prev, state: { ...state, globalFilter: 'admin' } }));
  expect(names()).toEqual(['Jane']);
  table.setOptions((prev) => ({ ...prev, state: { ...state, filterLinkOperator: 'and' } }));
  expect(names()).toEqual([]);
});

describe('smartFilter', () => {
  it('matches accented and decomposed text in search and column filters', () => {
    const row = makeRow('José Pe\u0301rez');
    expect(matchesSearch(row, 'name', 'JOSE PEREZ')).toBe(true);
    expect(smartFilter(row, 'name', { operator: 'endsWith', value: 'perez' })).toBe(true);
  });
  describe('empty checks', () => {
    it('isEmpty: returns true for null', () => {
      const filter: FilterValue = { operator: 'isEmpty', value: '' };
      expect(smartFilter(makeRow(null), 'col', filter)).toBe(true);
    });

    it('isEmpty: returns true for empty string', () => {
      const filter: FilterValue = { operator: 'isEmpty', value: '' };
      expect(smartFilter(makeRow(''), 'col', filter)).toBe(true);
    });

    it('isEmpty: returns false for non-empty', () => {
      const filter: FilterValue = { operator: 'isEmpty', value: '' };
      expect(smartFilter(makeRow('hello'), 'col', filter)).toBe(false);
    });

    it('isNotEmpty: returns false for null', () => {
      const filter: FilterValue = { operator: 'isNotEmpty', value: '' };
      expect(smartFilter(makeRow(null), 'col', filter)).toBe(false);
    });

    it('isNotEmpty: returns true for non-empty', () => {
      const filter: FilterValue = { operator: 'isNotEmpty', value: '' };
      expect(smartFilter(makeRow('hello'), 'col', filter)).toBe(true);
    });
  });

  describe('string operators', () => {
    it('contains: finds substring', () => {
      const filter: FilterValue = { operator: 'contains', value: 'world' };
      expect(smartFilter(makeRow('hello world'), 'col', filter)).toBe(true);
    });

    it('contains: case insensitive', () => {
      const filter: FilterValue = { operator: 'contains', value: 'HELLO' };
      expect(smartFilter(makeRow('hello world'), 'col', filter)).toBe(true);
    });

    it('startsWith', () => {
      const filter: FilterValue = { operator: 'startsWith', value: 'hello' };
      expect(smartFilter(makeRow('hello world'), 'col', filter)).toBe(true);
      expect(smartFilter(makeRow('world hello'), 'col', filter)).toBe(false);
    });

    it('equals: exact match', () => {
      const filter: FilterValue = { operator: 'equals', value: 'hello' };
      expect(smartFilter(makeRow('hello'), 'col', filter)).toBe(true);
      expect(smartFilter(makeRow('hello world'), 'col', filter)).toBe(false);
    });
  });

  describe('number operators', () => {
    it('greaterThan', () => {
      const filter: FilterValue = { operator: 'greaterThan', value: 10 };
      expect(smartFilter(makeRow(20), 'col', filter)).toBe(true);
      expect(smartFilter(makeRow(5), 'col', filter)).toBe(false);
    });

    it('between', () => {
      const filter: FilterValue = { operator: 'between', value: 10, value2: 20 };
      expect(smartFilter(makeRow(15), 'col', filter)).toBe(true);
      expect(smartFilter(makeRow(5), 'col', filter)).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('handles null cellValue with notEquals', () => {
      const filter: FilterValue = { operator: 'notEquals', value: 'something' };
      expect(smartFilter(makeRow(null), 'col', filter)).toBe(true);
    });

    it('rejects object cellValue in string comparisons', () => {
      const filter: FilterValue = { operator: 'contains', value: 'obj' };
      expect(smartFilter(makeRow({ foo: 'bar' }), 'col', filter)).toBe(false);
    });
  });
});
