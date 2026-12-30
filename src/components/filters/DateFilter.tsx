import { useFilterState } from './useFilterState';
import type { Column, Table } from '@tanstack/react-table';
import type { FilterOperator } from '../../utils/filters';
import { DateFilterConfig } from '../../types/filters';
import { useLocaleText } from '../../hooks/useLocaleText';

import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';

interface DateFilterProps<TData> {
  column: Column<TData, unknown>;
  table: Table<TData>;
  config?: DateFilterConfig;
}

export function DateFilter<TData>({ column, config }: DateFilterProps<TData>): React.ReactElement {
  const locale = useLocaleText();
  const {
    startPlaceholder = locale.filterPlaceholderStart,
    endPlaceholder = locale.filterPlaceholderEnd,
  } = config || {};

  const { operator, setOperator, value, setValue, value2, setValue2 } = useFilterState({ column });

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      <FormControl size="small" sx={{ minWidth: 130 }}>
        <Select
          value={operator}
          onChange={(e) => setOperator(e.target.value as FilterOperator)}
          displayEmpty
        >
          <MenuItem value="equals">{locale.filterOperatorEquals}</MenuItem>
          <MenuItem value="notEquals">{locale.filterOperatorNotEqual}</MenuItem>
          <MenuItem value="greaterThan">{locale.filterOperatorAfter}</MenuItem>
          <MenuItem value="greaterThanOrEqual">{locale.filterOperatorAfterOrEqual}</MenuItem>
          <MenuItem value="lessThan">{locale.filterOperatorBefore}</MenuItem>
          <MenuItem value="lessThanOrEqual">{locale.filterOperatorBeforeOrEqual}</MenuItem>
          <MenuItem value="between">{locale.filterOperatorBetween}</MenuItem>
          <MenuItem value="isEmpty">{locale.filterOperatorEmpty}</MenuItem>
          <MenuItem value="isNotEmpty">{locale.filterOperatorNotEmpty}</MenuItem>
        </Select>
      </FormControl>
      {operator !== 'isEmpty' && operator !== 'isNotEmpty' && (
        <TextField
          size="small"
          type="date"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          fullWidth
          label={operator === 'between' ? startPlaceholder : undefined}
          slotProps={{
            inputLabel: { shrink: true },
          }}
        />
      )}
      {operator === 'between' && (
        <TextField
          size="small"
          type="date"
          value={value2}
          onChange={(e) => setValue2(e.target.value)}
          fullWidth
          label={endPlaceholder}
          slotProps={{
            inputLabel: { shrink: true },
          }}
        />
      )}
    </Box>
  );
}
