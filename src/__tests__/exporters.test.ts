import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Table } from '@tanstack/react-table';
import { exportToCSV, exportToJSON } from '../utils/exporters';

interface FakeCell {
  column: { id: string };
  getValue: () => unknown;
}

interface FakeRow {
  getAllCells: () => FakeCell[];
}

interface FakeColumn {
  id: string;
  header: string;
}

function fakeCell(id: string, value: unknown): FakeCell {
  return { column: { id }, getValue: () => value };
}

function fakeRow(values: Record<string, unknown>, columnIds: string[]): FakeRow {
  return { getAllCells: () => columnIds.map((id) => fakeCell(id, values[id])) };
}

function fakeTable<TData>(
  columns: FakeColumn[],
  filteredRows: FakeRow[],
  selectedRows: FakeRow[] = [],
): Table<TData> {
  const toColumn = (col: FakeColumn) => ({ id: col.id, columnDef: { header: col.header } });
  return {
    getSelectedRowModel: () => ({ rows: selectedRows }),
    getFilteredRowModel: () => ({ rows: filteredRows }),
    getAllColumns: () => columns.map(toColumn),
    getVisibleLeafColumns: () => columns.map(toColumn),
  } as unknown as Table<TData>;
}

let blobs: Blob[];

beforeEach(() => {
  blobs = [];
  vi.spyOn(URL, 'createObjectURL').mockImplementation((obj) => {
    blobs.push(obj as Blob);
    return 'blob:fake';
  });
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

async function lastDownload(): Promise<string> {
  expect(blobs.length).toBeGreaterThan(0);
  return blobs[blobs.length - 1].text();
}

it('exportToCSV quotes values containing commas, quotes and newlines', async () => {
  const table = fakeTable<{ name: string }>(
    [{ id: 'name', header: 'Name' }],
    [fakeRow({ name: 'a,"b"\nc' }, ['name'])],
  );
  exportToCSV(table, { filename: 'test.csv' });
  expect(await lastDownload()).toBe('Name\n"a,""b""\nc"\n');
});

it('exportToCSV prefixes dangerous string cells with a quote but leaves numbers untouched', async () => {
  const table = fakeTable<{ a: string; b: number; c: string; d: string }>(
    [
      { id: 'a', header: 'A' },
      { id: 'b', header: 'B' },
      { id: 'c', header: 'C' },
      { id: 'd', header: 'D' },
    ],
    [fakeRow({ a: '=1+1', b: -5, c: '@cmd', d: '-5' }, ['a', 'b', 'c', 'd'])],
  );
  exportToCSV(table, { filename: 'test.csv' });
  expect(await lastDownload()).toBe("A,B,C,D\n'=1+1,-5,'@cmd,'-5\n");
});

it('exportToCSV escapes headers too when they start with a dangerous character', async () => {
  const table = fakeTable<Record<string, never>>(
    [{ id: 'x', header: '=SUM' }],
    [fakeRow({ x: 1 }, ['x'])],
  );
  exportToCSV(table, { filename: 'test.csv' });
  expect(await lastDownload()).toBe("'=SUM\n1\n");
});

it('exportToCSV selectedOnly exports only selected rows', async () => {
  const columns = [{ id: 'name', header: 'Name' }];
  const table = fakeTable<{ name: string }>(
    columns,
    [fakeRow({ name: 'all' }, ['name'])],
    [fakeRow({ name: 'picked' }, ['name'])],
  );
  exportToCSV(table, { filename: 'test.csv', selectedOnly: true });
  expect(await lastDownload()).toBe('Name\npicked\n');
});

it('exportToCSV includeHeaders=false omits the header line', async () => {
  const table = fakeTable<{ name: string }>(
    [{ id: 'name', header: 'Name' }],
    [fakeRow({ name: 'v' }, ['name'])],
  );
  exportToCSV(table, { filename: 'test.csv', includeHeaders: false });
  expect(await lastDownload()).toBe('v\n');
});

it('exportToJSON uniquifies duplicate headers so no column data is lost', async () => {
  const columns = [
    { id: 'monto1', header: 'Monto' },
    { id: 'monto2', header: 'Monto' },
  ];
  const table = fakeTable<{ monto1: number; monto2: number }>(columns, [
    fakeRow({ monto1: 10, monto2: 20 }, ['monto1', 'monto2']),
  ]);
  exportToJSON(table, { filename: 'test.json' });
  expect(JSON.parse(await lastDownload())).toEqual([{ Monto: 10, 'Monto (monto2)': 20 }]);
});

it('exportToJSON keeps plain header keys when headers are unique', async () => {
  const columns = [
    { id: 'name', header: 'Name' },
    { id: 'age', header: 'Age' },
  ];
  const table = fakeTable<{ name: string; age: number }>(columns, [
    fakeRow({ name: 'Ana', age: 30 }, ['name', 'age']),
  ]);
  exportToJSON(table, { filename: 'test.json' });
  expect(JSON.parse(await lastDownload())).toEqual([{ Name: 'Ana', Age: 30 }]);
});

it('exportToJSON selectedOnly exports only selected rows', async () => {
  const columns = [{ id: 'name', header: 'Name' }];
  const table = fakeTable<{ name: string }>(
    columns,
    [fakeRow({ name: 'all' }, ['name'])],
    [fakeRow({ name: 'picked' }, ['name'])],
  );
  exportToJSON(table, { filename: 'test.json', selectedOnly: true });
  expect(JSON.parse(await lastDownload())).toEqual([{ Name: 'picked' }]);
});
