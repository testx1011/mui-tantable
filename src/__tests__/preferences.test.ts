import { expect, it } from 'vitest';
import { readPreferences } from '../components/table/hooks/useTablePreferences';

it('restores only preferences from the matching version and ignores malformed storage', () => {
  const key = 'mui-tantable:preferences-test';
  const state = {
    sorting: [],
    columnFilters: [],
    columnVisibility: {},
    columnOrder: [],
    columnPinning: {},
    columnSizing: { name: 180 },
    pagination: { pageIndex: 2, pageSize: 10 },
    density: 'compact',
    rowSelection: { 1: true },
    filterLinkOperator: 'or',
  };
  try {
    localStorage.setItem(key, JSON.stringify({ version: 2, state }));
    expect(readPreferences('preferences-test', 1)).toEqual({});
    const restored = readPreferences('preferences-test', 2);
    expect(restored.columnSizing).toEqual({ name: 180 });
    expect(restored.filterLinkOperator).toBe('or');
    expect(restored.rowSelection).toBeUndefined();
    localStorage.setItem(key, '{');
    expect(readPreferences('preferences-test', 2)).toEqual({});
  } finally {
    localStorage.removeItem(key);
  }
});
