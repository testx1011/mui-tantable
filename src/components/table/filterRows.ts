import {
  getFilteredRowModel,
  type RowModel,
  type Table,
  type TableState,
} from '@tanstack/react-table';
import type { TanTableState } from '../../types';

export function filterLink(state: TableState): 'and' | 'or' {
  return (
    (state as TableState & Pick<TanTableState, 'filterLinkOperator'>).filterLinkOperator ?? 'and'
  );
}

export function filterRows<T>(table: Table<T>): () => RowModel<T> {
  const standard = getFilteredRowModel<T>()(table);
  // Give TanStack one predicate for the OR group, leaving global search independent.
  const any = getFilteredRowModel<T>()({
    ...table,
    get options() {
      return table.options;
    },
    getColumn(id) {
      const column = table.getColumn(id);
      if (!column) return undefined;
      const filters = table.getState().columnFilters;
      if (id !== filters[0].id) return { ...column, getFilterFn: () => () => true };
      const tests = filters.flatMap(({ id, value }) => {
        const fn = table.getColumn(id)?.getFilterFn();
        return fn ? [{ id, fn, value: fn.resolveFilterValue?.(value) ?? value }] : [];
      });
      return {
        ...column,
        getFilterFn: () => (row, _id, _value, meta) =>
          tests.some(({ id, fn, value }) => fn(row, id, value, meta)),
      };
    },
  });
  return () =>
    filterLink(table.getState()) === 'or' && table.getState().columnFilters.length > 1
      ? any()
      : standard();
}
