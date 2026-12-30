import React from 'react';
import { useFilterState } from './useFilterState';
import SearchIcon from '@mui/icons-material/Search';
import type { Column } from '@tanstack/react-table';
import type { TextFilterConfig } from '../../types';
import type { FilterOperator } from '../../utils/filters';
import { useLocaleText } from '../../hooks/useLocaleText';

import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';

interface TextFilterProps<TData> {
  column: Column<TData, unknown>;
  config?: TextFilterConfig;
}

export function TextFilter<TData>({ column, config }: TextFilterProps<TData>): React.ReactElement {
  const locale = useLocaleText();
  const { placeholder = locale.toolbarSearchPlaceholder, debounce = 300 } = config || {};

  const { operator, setOperator, value, setValue } = useFilterState({
    column,
    debounce,
    defaultOperator: 'contains',
  });

  return (
    <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
      <FormControl size="small" sx={{ minWidth: 130 }}>
        <Select
          value={operator}
          onChange={(e) => setOperator(e.target.value as FilterOperator)}
          displayEmpty
          variant="outlined"
        >
          <MenuItem value="contains">{locale.filterOperatorContains}</MenuItem>
          <MenuItem value="equals">{locale.filterOperatorEquals}</MenuItem>
          <MenuItem value="startsWith">{locale.filterOperatorStartsWith}</MenuItem>
          <MenuItem value="endsWith">{locale.filterOperatorEndsWith}</MenuItem>
          <MenuItem value="isEmpty">{locale.filterOperatorEmpty}</MenuItem>
          <MenuItem value="isNotEmpty">{locale.filterOperatorNotEmpty}</MenuItem>
        </Select>
      </FormControl>
      {operator !== 'isEmpty' && operator !== 'isNotEmpty' && (
        <TextField
          size="small"
          fullWidth
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
      )}
    </Box>
  );
}
