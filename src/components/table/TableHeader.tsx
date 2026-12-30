import type { Table } from '@tanstack/react-table';
import type { TanTableColumnDef } from '../../types/columns';
import type { ColumnGroupingState } from '../../types/columnGrouping';
import { ColumnHeader } from '../ColumnHeader';
import { getCommonPinningStyles } from './utils';

import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Checkbox from '@mui/material/Checkbox';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import React from 'react';

interface Props<TData> {
  table: Table<TData>;
  cellPadding: string;
  enableExpanding: boolean;
  enableRowSelection: boolean;
  enableMultiRowSelection: boolean;
  enableColumnResizing: boolean;
  enableColumnOrdering: boolean;
  enableRowNumbering: boolean;
  enableRowReordering?: boolean;
  currentDensity: 'compact' | 'standard' | 'comfortable';
  columnGroupingState?: ColumnGroupingState;
  columnGroupHeaderHeight?: number;
}

export function TableHeaderComponent<TData>({
  table,
  cellPadding,
  enableExpanding,
  enableRowSelection,
  enableMultiRowSelection,
  enableColumnResizing,
  enableColumnOrdering,
  enableRowNumbering,
  enableRowReordering,
  currentDensity,
  columnGroupingState,
  columnGroupHeaderHeight,
}: Props<TData>): React.ReactElement {
  const hasColumnGrouping = columnGroupingState && columnGroupingState.headerStructure.length > 0;
  const hasFeatureColumns =
    enableRowNumbering || enableExpanding || enableRowSelection || enableRowReordering;

  return (
    <TableHead>
      {hasColumnGrouping
        ? columnGroupingState.headerStructure.map((headerRow, rowIndex) => {
            const firstRightPinnedIdx = headerRow.groups.findIndex(
              (group) =>
                group.isLeaf &&
                group.columnId &&
                table.getColumn(group.columnId)?.getIsPinned() === 'right',
            );
            const fillerIndex =
              firstRightPinnedIdx === -1 ? headerRow.groups.length : firstRightPinnedIdx;

            return (
              <TableRow key={`group-row-${rowIndex}`}>
                {hasFeatureColumns && rowIndex === 0 && (
                  <TableCell
                    colSpan={
                      (enableRowNumbering ? 1 : 0) +
                      (enableExpanding ? 1 : 0) +
                      (enableRowSelection ? 1 : 0) +
                      (enableRowReordering ? 1 : 0)
                    }
                    rowSpan={columnGroupingState.headerStructure.length}
                    aria-label="Row controls"
                    sx={{ p: cellPadding, verticalAlign: 'middle' }}
                  />
                )}
                {headerRow.groups.map((group, colIndex) => {
                  const renderCell = () => {
                    if (group.isLeaf && group.columnId) {
                      const header = table
                        .getHeaderGroups()
                        .flatMap((g) => g.headers)
                        .find((h) => h.column.id === group.columnId);
                      if (!header) return null;

                      const columnDef = header.column.columnDef as TanTableColumnDef<TData>;
                      return (
                        <TableCell
                          key={header.id}
                          sortDirection={header.column.getIsSorted()}
                          colSpan={group.colSpan}
                          rowSpan={group.rowSpan}
                          align={columnDef.align || 'left'}
                          sx={{
                            p: 0,
                            width: header.column.getSize(),
                            minWidth: columnDef.minSize,
                            maxWidth: columnDef.maxSize,
                            ...getCommonPinningStyles(header.column, {
                              surface: 'header',
                            }),
                          }}
                        >
                          <ColumnHeader
                            header={header}
                            title={header.column.columnDef.header as React.ReactNode}
                            enableResizing={enableColumnResizing}
                            enableReordering={enableColumnOrdering}
                            cellPadding={cellPadding}
                            className={columnDef.headerClassName}
                          />
                        </TableCell>
                      );
                    }

                    return (
                      <TableCell
                        key={group.groupId || `group-${rowIndex}-${colIndex}`}
                        colSpan={group.colSpan}
                        rowSpan={group.rowSpan}
                        align={group.headerName ? group.headerAlign || 'left' : 'left'}
                        sx={{
                          p: cellPadding,
                          backgroundColor: 'background.paper',
                          fontWeight: 600,
                          textAlign: group.headerAlign || 'left',
                          verticalAlign: 'middle',
                          height: columnGroupHeaderHeight,
                        }}
                      >
                        {group.headerName}
                      </TableCell>
                    );
                  };

                  return (
                    <React.Fragment key={group.groupId ?? `__colgroup-${colIndex}`}>
                      {colIndex === fillerIndex && (
                        <TableCell
                          key="filler"
                          aria-hidden
                          sx={{ p: 0, minWidth: 0, width: 'auto', backgroundColor: 'grey.100' }}
                        />
                      )}
                      {renderCell()}
                    </React.Fragment>
                  );
                })}
                {fillerIndex === headerRow.groups.length && (
                  <TableCell
                    key="filler"
                    aria-hidden
                    sx={{ p: 0, minWidth: 0, width: 'auto', backgroundColor: 'grey.100' }}
                  />
                )}
              </TableRow>
            );
          })
        : table.getHeaderGroups().map((headerGroup) => {
            const firstRightPinnedIdx = headerGroup.headers.findIndex(
              (h) => h.column.getIsPinned() === 'right',
            );
            const fillerIndex =
              firstRightPinnedIdx === -1 ? headerGroup.headers.length : firstRightPinnedIdx;

            return (
              <TableRow key={headerGroup.id}>
                {enableRowNumbering && (
                  <TableCell
                    sx={{ width: 50, p: cellPadding, textAlign: 'center' }}
                    aria-label="Row number"
                  >
                    <Typography variant="caption" color="text.secondary">
                      #
                    </Typography>
                  </TableCell>
                )}
                {enableExpanding && (
                  <TableCell aria-label="Expand row" sx={{ width: 48, p: cellPadding }} />
                )}
                {enableRowSelection && (
                  <TableCell aria-label="Row selection" sx={{ width: 48, p: cellPadding }}>
                    {enableMultiRowSelection && (
                      <Checkbox
                        checked={table.getIsAllRowsSelected()}
                        indeterminate={table.getIsSomeRowsSelected()}
                        onChange={table.getToggleAllRowsSelectedHandler()}
                        name="select-all-rows"
                        size={currentDensity === 'compact' ? 'small' : 'medium'}
                        slotProps={{ input: { 'aria-label': 'Select all rows' } }}
                      />
                    )}
                  </TableCell>
                )}
                {enableRowReordering && (
                  <TableCell aria-hidden sx={{ width: 40, p: cellPadding }} />
                )}

                {headerGroup.headers.map((header, index) => {
                  const columnDef = header.column.columnDef as TanTableColumnDef<TData>;
                  const align = columnDef.align || 'left';

                  return (
                    <React.Fragment key={header.id}>
                      {index === fillerIndex && (
                        <TableCell
                          key="filler"
                          aria-hidden
                          sx={{ p: 0, minWidth: 0, width: 'auto' }}
                        />
                      )}
                      <TableCell
                        key={header.id}
                        sortDirection={header.column.getIsSorted()}
                        align={align}
                        sx={{
                          p: 0,
                          width: header.getSize(),
                          minWidth: columnDef.minSize,
                          maxWidth: columnDef.maxSize,
                          ...getCommonPinningStyles(header.column, {
                            surface: 'header',
                          }),
                        }}
                      >
                        {header.isPlaceholder ? null : (
                          <ColumnHeader
                            header={header}
                            title={header.column.columnDef.header as React.ReactNode}
                            enableResizing={enableColumnResizing}
                            enableReordering={enableColumnOrdering}
                            cellPadding={cellPadding}
                            className={columnDef.headerClassName}
                          />
                        )}
                      </TableCell>
                    </React.Fragment>
                  );
                })}
                {fillerIndex === headerGroup.headers.length && (
                  <TableCell key="filler" aria-hidden sx={{ p: 0, minWidth: 0, width: 'auto' }} />
                )}
              </TableRow>
            );
          })}
    </TableHead>
  );
}
