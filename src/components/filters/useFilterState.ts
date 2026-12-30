import { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { Column } from '@tanstack/react-table';
import type { FilterValue, FilterOperator } from '../../utils/filters';

export const DraftFilters = createContext(false);

interface UseFilterStateOptions<TData = unknown> {
  defaultOperator?: FilterOperator;
  column: Column<TData, unknown>;
  debounce?: number;
  parseValue?: (value: string) => string | number | Date | null;
  serializeValue?: (value: unknown) => string;
}

interface UseFilterStateResult {
  operator: FilterOperator;
  setOperator: (op: FilterOperator) => void;
  value: string;
  setValue: (v: string) => void;
  value2: string;
  setValue2: (v: string) => void;
}

/**
 * Shared hook for filter state management with debounced column.setFilterValue.
 * Eliminates duplicated logic across TextFilter, NumberFilter, and DateFilter.
 */
export function useFilterState<TData = unknown>({
  column,
  defaultOperator = 'equals',
  debounce = 300,
  parseValue = (v) => v,
  serializeValue = (v) => String(v ?? ''),
}: UseFilterStateOptions<TData>): UseFilterStateResult {
  const draft = useContext(DraftFilters);
  const [input, setInput] = useState(() => {
    const raw = column.getFilterValue();
    const filter = raw as FilterValue | undefined;
    return {
      operator: filter?.operator ?? defaultOperator,
      value: serializeValue(filter?.operator ? filter.value : raw),
      value2: serializeValue(filter?.value2),
    };
  });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function change(next: typeof input) {
    setInput(next);
    const { operator, value, value2 } = next;
    const empty =
      value === '' &&
      operator !== 'isEmpty' &&
      operator !== 'isNotEmpty' &&
      (operator !== 'between' || (!draft && value2 === ''));
    const commit = () =>
      column.setFilterValue(
        empty
          ? undefined
          : {
              operator,
              value: parseValue(value),
              value2: operator === 'between' ? parseValue(value2) : undefined,
            },
      );
    clearTimeout(timer.current);
    if (draft) commit();
    else timer.current = setTimeout(commit, debounce);
  }
  return {
    ...input,
    setOperator: (operator) => change({ ...input, operator }),
    setValue: (value) => change({ ...input, value }),
    setValue2: (value2) => change({ ...input, value2 }),
  };
}
