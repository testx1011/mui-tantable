import React from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import type { Table, Row, Cell } from '@tanstack/react-table';
import type { TanTableColumnDef } from '../../types/columns';
import type { TanTableCellParams, TanTableRowParams } from '../../types/core';
import { getCommonPinningStyles } from './utils';
import { flexRender } from '@tanstack/react-table';
import { ListViewRow } from './ListViewRow';

import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';

// Wrapper for user-provided subcomponent renderFn, kept at module scope
interface SubComponentWrapperProps<TData> {
  row: Row<TData>;
  renderSubComponent: (props: { row: Row<TData> }) => React.ReactNode;
}

function SubComponentWrapper<TData>({ row, renderSubComponent }: SubComponentWrapperProps<TData>) {
  return <>{renderSubComponent({ row })}</>;
}

interface Props<TData> {
  table: Table<TData>;
  rows: Row<TData>[];
  enableExpanding: boolean;
  enableRowSelection: boolean;
  enableCellSelection: boolean;
  enableEditing: boolean;
  enableListView: boolean;
  enableRowNumbering: boolean;
  enableRowReordering?: boolean;
  renderListViewItem?: (row: Row<TData>) => React.ReactNode;
  editMode: 'cell' | 'row';
  currentDensity: 'compact' | 'standard' | 'comfortable';
  cellPadding: string;
  selectedCell: { rowId: string; colId: string } | null;
  setSelectedCell: (s: { rowId: string; colId: string } | null) => void;
  startRowEdit: (row: Row<TData>) => void;
  startCellEdit: (row: Row<TData>, colId: string) => void;
  renderSubComponent?: (props: { row: Row<TData> }) => React.ReactNode;
  onRowClick?: (row: Row<TData>) => void;
  onRowDoubleClick?: (row: Row<TData>) => void;
  virtualRowStartIndex?: number;
  dragState?: {
    draggedRowId: string | null;
    dropTargetRowId: string | null;
    isDragging: boolean;
  };
  onDragStart?: (rowId: string) => void;
  onDragOver?: (e: React.DragEvent<HTMLTableRowElement>, targetRowId: string) => void;
  onDragLeave?: (e: React.DragEvent<HTMLTableRowElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLTableRowElement>, targetRowId: string) => void;
  onDragEnd?: () => void;
  getRowStyle?: (rowId: string) => React.CSSProperties;
  getRowClassName?: (params: TanTableRowParams<TData>) => string;
  getCellClassName?: (params: TanTableCellParams<TData, unknown>) => string;
}

export function RowRenderer<TData>({
  table,
  rows,
  enableExpanding,
  enableRowSelection,
  enableCellSelection,
  enableEditing,
  enableListView,
  enableRowNumbering,
  enableRowReordering,
  renderListViewItem,
  editMode,
  currentDensity,
  cellPadding,
  selectedCell,
  setSelectedCell,
  startRowEdit,
  startCellEdit,
  renderSubComponent,
  onRowClick,
  onRowDoubleClick,
  virtualRowStartIndex = 0,
  dragState,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  getRowStyle,
  getRowClassName,
  getCellClassName,
}: Props<TData>): React.ReactElement {
  const [hoveredRowId, setHoveredRowId] = React.useState<string | null>(null);
  const anchor = React.useRef<string | null>(null);
  function selectRow(row: Row<TData>, checked: boolean, shift: boolean) {
    if (shift && row.getCanMultiSelect() && anchor.current !== null) {
      const page = table.getRowModel().rows;
      const start = page.findIndex((item) => item.id === anchor.current);
      const end = page.findIndex((item) => item.id === row.id);
      if (start >= 0 && end >= 0) {
        table.setRowSelection((previous) => {
          const next = { ...previous };
          for (const item of page.slice(Math.min(start, end), Math.max(start, end) + 1)) {
            if (!item.getCanSelect() || !item.getCanMultiSelect()) continue;
            if (checked) next[item.id] = true;
            else delete next[item.id];
          }
          return next;
        });
        return;
      }
    }
    anchor.current = row.id;
    row.toggleSelected(checked);
  }
  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const isServerSide = table.getCoreRowModel().rows.length > pageSize;

  return (
    <>
      {rows.map((row, index) => {
        const rowIndex = virtualRowStartIndex + index;
        const displayIndex = isServerSide ? pageIndex * pageSize + index + 1 : rowIndex + 1;
        const isDraggedRow = dragState?.draggedRowId === row.id;

        if (enableListView && renderListViewItem) {
          return (
            <ListViewRow
              key={row.id}
              row={row}
              renderListViewItem={renderListViewItem}
              enableExpanding={enableExpanding}
              enableRowSelection={enableRowSelection}
              table={table}
            />
          );
        }

        return (
          <React.Fragment key={row.id}>
            <TableRow
              hover
              selected={row.getIsSelected()}
              onClick={() => onRowClick?.(row)}
              onDoubleClick={() => {
                if (enableEditing && editMode === 'row') {
                  startRowEdit(row);
                }
                onRowDoubleClick?.(row);
              }}
              onDragOver={(e) => onDragOver?.(e, row.id)}
              onDragLeave={onDragLeave}
              onDrop={(e) => onDrop?.(e, row.id)}
              sx={{
                cursor:
                  onRowClick || onRowDoubleClick || (enableEditing && editMode === 'row')
                    ? 'pointer'
                    : 'default',
                transition:
                  'background-color 160ms ease, box-shadow 160ms ease, opacity 160ms ease',
                ...(getRowStyle?.(row.id) || {}),
              }}
              className={
                getRowClassName
                  ? getRowClassName({
                      id: row.id,
                      row: row.original,
                      columns: table
                        .getAllColumns()
                        .map((c) => c.columnDef as TanTableColumnDef<TData>),
                      rowIndex,
                    })
                  : undefined
              }
            >
              {enableRowNumbering && (
                <TableCell
                  sx={{
                    p: cellPadding,
                    textAlign: 'center',
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                    width: 50,
                  }}
                >
                  {displayIndex}
                </TableCell>
              )}

              {enableExpanding && (
                <TableCell sx={{ p: cellPadding }}>
                  {row.getCanExpand() && (
                    <Button
                      size="small"
                      aria-label={row.getIsExpanded() ? 'Collapse row' : 'Expand row'}
                      onClick={(e) => {
                        e.stopPropagation();
                        row.toggleExpanded();
                      }}
                      style={{ minWidth: 0, padding: 4 }}
                    >
                      {row.getIsExpanded() ? <KeyboardArrowDownIcon /> : <KeyboardArrowRightIcon />}
                    </Button>
                  )}
                </TableCell>
              )}

              {enableRowSelection && (
                <TableCell sx={{ p: cellPadding }}>
                  <Checkbox
                    checked={row.getIsSelected()}
                    disabled={!row.getCanSelect()}
                    onChange={(e) =>
                      selectRow(row, e.target.checked, (e.nativeEvent as MouseEvent).shiftKey)
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      if (enableCellSelection) setSelectedCell(null);
                    }}
                    name={`select-row-${row.id}`}
                    size={currentDensity === 'compact' ? 'small' : 'medium'}
                    slotProps={{ input: { 'aria-label': `Select row ${displayIndex}` } }}
                  />
                </TableCell>
              )}

              {enableRowReordering && (
                <TableCell
                  sx={{
                    p: cellPadding,
                    width: 40,
                    cursor: 'grab',
                    opacity: hoveredRowId === row.id || dragState?.isDragging ? 1 : 0.28,
                    color: isDraggedRow ? 'primary.main' : 'text.secondary',
                    transition: 'opacity 0.2s ease',
                    '&:active': {
                      cursor: 'grabbing',
                    },
                  }}
                  onMouseEnter={() => setHoveredRowId(row.id)}
                  onMouseLeave={() => setHoveredRowId(null)}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('rowId', row.id);
                    e.dataTransfer.effectAllowed = 'move';
                    onDragStart?.(row.id);
                  }}
                  onDragEnd={onDragEnd}
                >
                  <DragIndicatorIcon fontSize="small" />
                </TableCell>
              )}

              {row.getVisibleCells().map((cell: Cell<TData, unknown>, index: number) => {
                const visibleCells = row.getVisibleCells();
                const firstRightPinnedIdx = visibleCells.findIndex(
                  (c) => c.column.getIsPinned() === 'right',
                );
                const fillerIndex =
                  firstRightPinnedIdx === -1 ? visibleCells.length : firstRightPinnedIdx;

                const columnDef = cell.column.columnDef as TanTableColumnDef<TData>;
                const align = columnDef.align || 'left';
                const isCellSelected =
                  enableCellSelection &&
                  selectedCell?.rowId === row.id &&
                  selectedCell?.colId === cell.column.id;
                const isPinnedCell = Boolean(cell.column.getIsPinned());

                const cellClassNames: string[] = [];
                if (columnDef.cellClassName) {
                  const className =
                    typeof columnDef.cellClassName === 'function'
                      ? columnDef.cellClassName({
                          id: cell.id,
                          row,
                          cell,
                          column: cell.column,
                          value: cell.getValue(),
                          rowIndex,
                          colIndex: index,
                        } as TanTableCellParams<TData, unknown>)
                      : columnDef.cellClassName;
                  cellClassNames.push(className);
                }
                if (getCellClassName) {
                  cellClassNames.push(
                    getCellClassName({
                      id: cell.id,
                      row,
                      cell,
                      column: cell.column,
                      value: cell.getValue(),
                      rowIndex,
                      colIndex: index,
                    } as TanTableCellParams<TData, unknown>),
                  );
                }

                return (
                  <React.Fragment key={cell.id}>
                    {index === fillerIndex && (
                      <TableCell key="filler" sx={{ p: 0, minWidth: 0, width: 'auto' }} />
                    )}
                    <TableCell
                      data-row-id={row.id}
                      data-col-id={cell.column.id}
                      tabIndex={enableCellSelection ? -1 : undefined}
                      align={align}
                      className={cellClassNames.length > 0 ? cellClassNames.join(' ') : undefined}
                      onClick={(e) => {
                        if (
                          enableRowSelection &&
                          row.getCanSelect() &&
                          row.getCanMultiSelect() &&
                          (e.shiftKey || e.ctrlKey || e.metaKey) &&
                          !(e.target as Element).closest(
                            'a,button,input,textarea,select,[role="button"]',
                          )
                        ) {
                          e.stopPropagation();
                          selectRow(row, e.shiftKey || !row.getIsSelected(), e.shiftKey);
                          return;
                        }
                        if (enableCellSelection) {
                          e.stopPropagation();
                          setSelectedCell({
                            rowId: row.id,
                            colId: cell.column.id,
                          });
                        }
                      }}
                      sx={[
                        {
                          p: cellPadding,
                          width: cell.column.getSize(),
                          minWidth: (cell.column.columnDef as TanTableColumnDef<TData>).minSize,
                          maxWidth: (cell.column.columnDef as TanTableColumnDef<TData>).maxSize,
                          ...getCommonPinningStyles(cell.column, {
                            surface: 'cell',
                          }),
                        },
                        isPinnedCell && {
                          '.MuiTableRow-root:hover &': {
                            backgroundImage: (theme) =>
                              `linear-gradient(${theme.palette.action.hover} 0 100%)`,
                          },
                          '.MuiTableRow-root.Mui-selected &': {
                            backgroundImage: (theme) =>
                              `linear-gradient(${alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity)} 0 100%)`,
                          },
                          '.MuiTableRow-root.Mui-selected:hover &': {
                            backgroundImage: (theme) =>
                              `linear-gradient(${alpha(
                                theme.palette.primary.main,
                                theme.palette.action.selectedOpacity +
                                  theme.palette.action.hoverOpacity,
                              )} 0 100%)`,
                          },
                        },
                        isCellSelected && {
                          backgroundColor: (theme) => theme.palette.action.selected,
                          '&:hover': {
                            backgroundColor: (theme) => theme.palette.action.hover,
                          },
                          boxShadow: (theme) => `inset 0 0 0 2px ${theme.palette.primary.main}`,
                          zIndex: isPinnedCell ? 3 : 1,
                        },
                      ]}
                      onDoubleClick={(e) => {
                        if (enableEditing && editMode === 'cell') {
                          e.stopPropagation();
                          startCellEdit(row, cell.column.id);
                        }
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  </React.Fragment>
                );
              })}
              {(() => {
                const visibleCells = row.getVisibleCells();
                const firstRightPinnedIdx = visibleCells.findIndex(
                  (c) => c.column.getIsPinned() === 'right',
                );
                const fillerIndex =
                  firstRightPinnedIdx === -1 ? visibleCells.length : firstRightPinnedIdx;
                return fillerIndex === visibleCells.length ? (
                  <TableCell key="filler" sx={{ p: 0, minWidth: 0, width: 'auto' }} />
                ) : null;
              })()}
            </TableRow>
            {enableExpanding && row.getIsExpanded() && renderSubComponent && (
              <TableRow>
                <TableCell
                  colSpan={
                    table.getAllColumns().length +
                    1 + // Added 1 for the filler column
                    (enableRowNumbering ? 1 : 0) +
                    (enableRowSelection ? 1 : 0) +
                    (enableExpanding ? 1 : 0) +
                    (enableRowReordering ? 1 : 0)
                  }
                  sx={{ p: 0 }}
                >
                  <Collapse in={row.getIsExpanded()} timeout="auto" unmountOnExit>
                    <Box sx={{ p: 2 }}>
                      <SubComponentWrapper row={row} renderSubComponent={renderSubComponent} />
                    </Box>
                  </Collapse>
                </TableCell>
              </TableRow>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}
