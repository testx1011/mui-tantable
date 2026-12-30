import type { TanTablePaginationSlotProps } from '../types/core';
import { type JSX, useId } from 'react';
import { useLocaleText } from '../hooks/useLocaleText';

import Box from '@mui/material/Box';
import MuiPagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';

export type TablePaginationProps<TData> = TanTablePaginationSlotProps<TData>;

export function TablePagination<TData>({
  table,
  config,
  serverRowCount,
}: TablePaginationProps<TData>): JSX.Element {
  const { pageSizeOptions = [10, 25, 50, 100], showFirstLastButtons = true } = config || {};
  const locale = useLocaleText();
  const labelId = useId();

  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const pageCount = table.getPageCount();
  const totalRows = serverRowCount ?? table.getFilteredRowModel().rows.length;

  const startRow = pageIndex * pageSize + 1;
  const endRow = Math.min((pageIndex + 1) * pageSize, totalRows);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        p: 1,
        gap: 2,
        flexWrap: 'wrap',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" color="text.secondary" id={labelId}>
          {locale.paginationRowsPerPage}
        </Typography>
        <FormControl variant="standard">
          <Select
            value={pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            disableUnderline
            labelId={labelId}
            sx={{
              fontSize: '0.875rem',
              '& .MuiSelect-select': {
                paddingBottom: 0,
                paddingTop: 0,
              },
            }}
          >
            {pageSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>
                {size}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      <Typography variant="body2" color="text.secondary">
        {totalRows === 0
          ? locale.paginationNoRows
          : locale.paginationDisplayedRows({ from: startRow, to: endRow, count: totalRows })}
      </Typography>

      <MuiPagination
        count={pageCount}
        page={pageIndex + 1}
        onChange={(_, page) => table.setPageIndex(page - 1)}
        showFirstButton={showFirstLastButtons}
        showLastButton={showFirstLastButtons}
        color="primary"
        siblingCount={0}
        boundaryCount={1}
        aria-label={locale.paginationAriaLabel}
      />
    </Box>
  );
}
