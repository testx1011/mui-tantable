import { useState } from 'react';
import { DraftFilters } from './useFilterState';
import { filterLink } from '../table/filterRows';
import type { FilterValue } from '../../utils/filters';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import type { Table, Column } from '@tanstack/react-table';
import { TextFilter } from './TextFilter';
import { NumberFilter } from './NumberFilter';
import { DateFilter } from './DateFilter';
import { SelectFilter } from './SelectFilter';
import { MultiSelectFilter } from './MultiSelectFilter';
import {
  FilterType,
  FilterConfig,
  TextFilterConfig,
  NumberFilterConfig,
  DateFilterConfig,
  SelectFilterConfig,
  MultiSelectFilterConfig,
  TanTableColumnDef,
} from '../../types';
import { useLocaleText } from '../../hooks/useLocaleText';

import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';

interface FilterPanelProps<TData> {
  table: Table<TData>;
  onClose?: () => void;
}

// helper component to render filter input
function FilterInput<TData>({
  column,
  table,
}: {
  column: Column<TData, unknown>;
  table: Table<TData>;
}) {
  const colDef = column.columnDef as TanTableColumnDef<TData>;
  const filterType = colDef.filterType as FilterType | undefined;
  const filterConfig = colDef.filterConfig as FilterConfig | undefined;

  switch (filterType) {
    case 'text':
      return <TextFilter column={column} config={filterConfig as TextFilterConfig} />;
    case 'number':
      return <NumberFilter column={column} config={filterConfig as NumberFilterConfig} />;
    case 'date':
      return <DateFilter column={column} config={filterConfig as DateFilterConfig} table={table} />;
    case 'select':
      return <SelectFilter column={column} config={filterConfig as SelectFilterConfig} />;
    case 'multiSelect':
      return <MultiSelectFilter column={column} config={filterConfig as MultiSelectFilterConfig} />;
    default:
      return <TextFilter column={column} config={filterConfig as TextFilterConfig} />;
  }
}

export function FilterPanel<TData>({
  table,
  onClose,
}: FilterPanelProps<TData>): React.ReactElement {
  const locale = useLocaleText();
  const [draft, setDraft] = useState(table.getState().columnFilters);
  const [link, setLink] = useState(filterLink(table.getState()));
  const allColumns = table.getAllLeafColumns().filter((col) => col.getCanFilter());
  const filterRows = draft.map((f) => f.id);
  const invalidRange = draft.some(({ value }) => {
    const filter = value as FilterValue | undefined;
    if (filter?.operator !== 'between') return false;
    const { value: from, value2: to } = filter;
    return from == null || to == null || from === '' || to === '' || from > to;
  });
  const apply = () => {
    const columnFilters = draft.filter((f) => f.value !== undefined);
    table.setState((prev) => ({
      ...prev,
      columnFilters,
      filterLinkOperator: columnFilters.length > 1 ? link : 'and',
      pagination: { ...prev.pagination, pageIndex: 0 },
    }));
    onClose?.();
  };

  const handleAddFilter = () => {
    const usedIds = filterRows;
    const nextCol = allColumns.find((col) => !usedIds.includes(col.id));
    if (nextCol) {
      setDraft([...draft, { id: nextCol.id, value: undefined }]);
    }
  };

  const handleRemoveFilter = (columnId: string) => {
    setDraft(draft.filter((f) => f.id !== columnId));
  };

  const handleColumnChange = (oldId: string, newId: string) => {
    if (oldId === newId) return;
    setDraft(draft.map((f) => (f.id === oldId ? { id: newId, value: undefined } : f)));
  };

  return (
    <DraftFilters.Provider value>
      <Box sx={{ p: 2, width: 'min(760px, calc(100vw - 32px))', boxSizing: 'border-box' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {locale.filterPanelTitle}
        </Typography>
        <Stack spacing={2}>
          {filterRows.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              {locale.filterPanelNoActive}
            </Typography>
          )}
          {draft.length > 1 && (
            <Select
              size="small"
              value={link}
              onChange={(e) => setLink(e.target.value as typeof link)}
              inputProps={{ 'aria-label': locale.filterPanelTitle }}
            >
              <MenuItem value="and">{locale.filterPanelAll}</MenuItem>
              <MenuItem value="or">{locale.filterPanelAny}</MenuItem>
            </Select>
          )}
          {draft.map(({ id: colId, value }) => {
            const column = table.getColumn(colId);
            if (!column) return null;

            return (
              <Box
                key={colId}
                sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'flex-start' }}
              >
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>{locale.filterPanelColumnLabel}</InputLabel>
                  <Select
                    value={colId}
                    label={locale.filterPanelColumnLabel}
                    inputProps={{ 'aria-label': locale.filterPanelColumnLabel }}
                    onChange={(e) => handleColumnChange(colId, e.target.value)}
                  >
                    {allColumns.map((col) => (
                      <MenuItem
                        key={col.id}
                        value={col.id}
                        disabled={col.id !== colId && filterRows.includes(col.id)}
                      >
                        {flexRenderHeader(col)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Box sx={{ flexGrow: 1, minWidth: 250 }}>
                  <FilterInput
                    column={{
                      ...column,
                      getFilterValue: () => value,
                      setFilterValue: (next) =>
                        setDraft((prev) =>
                          prev.map((f) =>
                            f.id === colId
                              ? { ...f, value: typeof next === 'function' ? next(f.value) : next }
                              : f,
                          ),
                        ),
                    }}
                    table={table}
                  />
                </Box>
                <IconButton
                  size="small"
                  onClick={() => handleRemoveFilter(colId)}
                  aria-label={`Remove filter for ${column?.columnDef.header || colId}`}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            );
          })}
          <Button
            startIcon={<AddIcon />}
            onClick={handleAddFilter}
            disabled={filterRows.length >= allColumns.length}
          >
            {locale.filterPanelAddFilter}
          </Button>
          {invalidRange && (
            <Typography role="alert" color="error">
              {locale.filterPanelRangeError}
            </Typography>
          )}
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            {onClose && <Button onClick={onClose}>{locale.actionCancel}</Button>}
            <Button variant="contained" disabled={invalidRange} onClick={apply}>
              {locale.filterPanelApply}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </DraftFilters.Provider>
  );
}

// Helper to get header string
function flexRenderHeader<TData>(column: Column<TData, unknown>) {
  // This is a simplification. In reality, header could be a function or component.
  // We try to get a string representation.
  const header = column.columnDef.header;
  if (typeof header === 'string') return header;
  if (typeof header === 'function') return column.id; // Fallback
  return column.id;
}
