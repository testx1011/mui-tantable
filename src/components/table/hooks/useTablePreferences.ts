import { useEffect, useRef, type RefObject } from 'react';
import type { TableState } from '@tanstack/react-table';
import type { Density, TanTableState } from '../../../types';

type Preferences = Partial<TanTableState> & { scroll?: { top: number; left: number } };

export function readPreferences(key: string | undefined, version: number): Preferences {
  if (!key) return {};
  try {
    const saved = JSON.parse(localStorage.getItem(`mui-tantable:${key}`) ?? 'null');
    if (saved?.version !== version) return {};
    const {
      sorting,
      columnFilters,
      columnVisibility,
      columnOrder,
      columnPinning,
      columnSizing,
      globalFilter,
      pagination,
      density,
      scroll,
      filterLinkOperator,
    } = saved.state;
    const ids = (value: unknown) =>
      Array.isArray(value) && value.every((id) => typeof id === 'string');
    if (
      !Array.isArray(sorting) ||
      !sorting.every((s) => typeof s?.id === 'string' && typeof s.desc === 'boolean') ||
      !Array.isArray(columnFilters) ||
      !columnFilters.every((f) => typeof f?.id === 'string') ||
      !ids(columnOrder) ||
      !columnPinning ||
      !ids(columnPinning.left ?? []) ||
      !ids(columnPinning.right ?? []) ||
      !columnVisibility ||
      !Object.values(columnVisibility).every((v) => typeof v === 'boolean') ||
      !columnSizing ||
      !Object.values(columnSizing).every(Number.isFinite) ||
      (globalFilter != null && typeof globalFilter !== 'string') ||
      (filterLinkOperator != null && !['and', 'or'].includes(filterLinkOperator)) ||
      (scroll && (!Number.isFinite(scroll.top) || !Number.isFinite(scroll.left))) ||
      !Number.isInteger(pagination?.pageIndex) ||
      pagination.pageIndex < 0 ||
      !Number.isInteger(pagination.pageSize) ||
      pagination.pageSize < 1 ||
      !['compact', 'standard', 'comfortable'].includes(density)
    )
      return {};
    return {
      sorting,
      columnFilters,
      columnVisibility,
      columnOrder,
      columnPinning,
      columnSizing,
      globalFilter,
      pagination,
      density,
      scroll,
      filterLinkOperator,
    };
  } catch {
    return {};
  }
}

export function useTablePreferences(
  key: string | undefined,
  version: number,
  state: TableState,
  density: Density,
  container: RefObject<HTMLDivElement | null>,
  loading: boolean,
): void {
  const {
    sorting,
    columnFilters,
    columnVisibility,
    columnOrder,
    columnPinning,
    columnSizing,
    globalFilter,
    pagination,
  } = state;
  const restored = useRef(false);
  const { filterLinkOperator } = state as TableState & Pick<TanTableState, 'filterLinkOperator'>;
  const pending = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => pending.current?.(), []);
  useEffect(() => {
    const node = container.current;
    if (!key || !node || loading) return;
    if (!restored.current) {
      const { scroll } = readPreferences(key, version);
      if (scroll) node.scrollTo(scroll);
      restored.current = true;
    }
    let timer: ReturnType<typeof setTimeout>;
    const save = () => {
      pending.current = undefined;
      const scroll = { top: node.scrollTop, left: node.scrollLeft };
      try {
        localStorage.setItem(
          `mui-tantable:${key}`,
          JSON.stringify({
            version,
            state: {
              sorting,
              columnFilters,
              columnVisibility,
              columnOrder,
              columnPinning,
              columnSizing,
              globalFilter,
              pagination,
              density,
              scroll,
              filterLinkOperator,
            },
          }),
        );
      } catch {
        // Storage can be unavailable or full.
      }
    };
    const schedule = () => {
      pending.current = save;
      clearTimeout(timer);
      timer = setTimeout(save, 150);
    };
    schedule();
    node.addEventListener('scroll', schedule);
    window.addEventListener('pagehide', save);
    return () => {
      clearTimeout(timer);
      node.removeEventListener('scroll', schedule);
      window.removeEventListener('pagehide', save);
    };
  }, [
    key,
    version,
    container,
    loading,
    sorting,
    columnFilters,
    columnVisibility,
    columnOrder,
    columnPinning,
    columnSizing,
    globalFilter,
    pagination,
    density,
    filterLinkOperator,
  ]);
}
