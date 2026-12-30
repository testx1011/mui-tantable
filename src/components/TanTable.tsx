import React, { useEffect, Suspense, JSX } from 'react';
import { matchesSearch } from '../utils/filters';
import { filterLink, filterRows } from './table/filterRows';
import { readPreferences, useTablePreferences } from './table/hooks/useTablePreferences';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getExpandedRowModel,
  getGroupedRowModel,
  ColumnDef as TanStackColumnDef,
  type Column,
  type Row,
  type Table as TanStackTable,
} from '@tanstack/react-table';
// ColumnHeader is used inside TableHeaderComponent
import type {
  TanTableProps,
  Density,
  TanTableState,
  TanTableExportFormat,
  TanTableApiRef,
  TanTableToolbarSlotProps,
  TanTablePaginationSlotProps,
  TanTableEmptyStateSlotProps,
} from '../types/core';
import type { ExportOptions, ServerSideParams } from '../types/toolbar';
import type { TableState } from '@tanstack/react-table';

const LazyTablePagination = React.lazy(() =>
  import('./TablePagination').then((m) => ({ default: m.TablePagination })),
) as unknown as React.ComponentType<TanTablePaginationSlotProps<unknown>>;
const LazyTableToolbar = React.lazy(() =>
  import('./TableToolbar').then((m) => ({ default: m.TableToolbar })),
) as unknown as React.ComponentType<TanTableToolbarSlotProps<unknown>>;
import { ErrorBoundary } from './ErrorBoundary';
import { RowRenderer } from './table/RowRenderer';

import type { Virtualizer } from '@tanstack/react-virtual';
const VirtualRows = React.lazy(() => import('./table/VirtualRows'));
import { useEditingState } from './table/hooks/useEditingState';
import type { TanTableColumnDef } from '../types/columns';
import { useEnhancedColumns } from './table/hooks/useEnhancedColumns';
import { useCellNavigation } from './table/hooks/useCellNavigation';
import { useRowReorder } from './table/hooks/useRowReorder';
import { useTableEvents } from './table/hooks/useTableEvents';
import { parseColumnGrouping } from './table/hooks/useColumnGrouping';
import { TanTableApiProvider } from './table/context/TanTableApiContext';
import { TableHeaderComponent } from './table/TableHeader';
import { TableFooterComponent } from './table/TableFooter';
import { getCommonPinningStyles } from './table/utils';
import { LocaleTextProvider } from '../hooks/useLocaleText';
import { TANTABLE_DEFAULT_LOCALE_TEXT } from '../locales/enUS';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';

// using getCommonPinningStyles from './table/utils'

// SkeletonRows was previously defined inside the component which violated
// react-doctor/no-nested-component-definition.  Move it to module scope and
// parameterize the pieces it needs.

const EMPTY_GROUPED_COLUMNS: string[] = [];

interface SkeletonRowsProps<TData> {
  count: number;
  enableExpanding: boolean;
  enableRowSelection: boolean;
  enableRowNumbering: boolean;
  cellPadding: string;
  columns: Column<TData, unknown>[];
}

const SkeletonRows = <TData,>({
  count,
  enableExpanding,
  enableRowSelection,
  enableRowNumbering,
  cellPadding,
  columns,
}: SkeletonRowsProps<TData>) => {
  return (
    <>
      {Array.from({ length: count }).map((_, rowIndex) => {
        const firstRightPinnedIdx = columns.findIndex((c) => c.getIsPinned() === 'right');
        const fillerIndex = firstRightPinnedIdx === -1 ? columns.length : firstRightPinnedIdx;

        return (
          <TableRow key={`skeleton-${rowIndex}`}>
            {enableRowNumbering && (
              <TableCell sx={{ p: cellPadding, textAlign: 'center', width: 50 }}>
                <Skeleton variant="text" width={20} />
              </TableCell>
            )}
            {enableExpanding && (
              <TableCell sx={{ p: cellPadding }}>
                <Skeleton variant="circular" width={24} height={24} />
              </TableCell>
            )}
            {enableRowSelection && (
              <TableCell sx={{ p: cellPadding }}>
                <Skeleton variant="rounded" width="100%" height={24} />
              </TableCell>
            )}
            {columns.map((column: Column<TData, unknown>, index: number) => (
              <React.Fragment key={`skeleton-${rowIndex}-${column.id}`}>
                {index === fillerIndex && (
                  <TableCell key="filler" sx={{ p: 0, minWidth: 0, width: 'auto' }} />
                )}
                <TableCell
                  sx={{
                    p: cellPadding,
                    ...getCommonPinningStyles(column),
                  }}
                >
                  <Skeleton
                    variant="text"
                    width={['60%', '75%', '40%', '90%', '55%', '85%', '70%'][rowIndex % 7]}
                  />
                </TableCell>
              </React.Fragment>
            ))}
            {fillerIndex === columns.length && (
              <TableCell key="filler" sx={{ p: 0, minWidth: 0, width: 'auto' }} />
            )}
          </TableRow>
        );
      })}
    </>
  );
};

const DefaultEmptyState = <TData,>({
  emptyMessage,
  colSpan,
}: TanTableEmptyStateSlotProps<TData>) => {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} sx={{ textAlign: 'center', p: 4 }}>
        <Typography color="text.secondary">{emptyMessage}</Typography>
      </TableCell>
    </TableRow>
  );
};

export function TanTable<TData>(props: TanTableProps<TData>): JSX.Element {
  return (
    <TableInstance key={JSON.stringify([props.storageKey, props.storageVersion])} {...props} />
  );
}

function TableInstance<TData>({
  data,
  columns,
  enableRowSelection = false,
  enableMultiRowSelection = true,
  enableSorting = true,
  enableMultiSort = true,
  enableColumnFilters = true,
  enableGlobalFilter = true,
  enablePagination = true,
  enableExpanding = false,
  enableVirtualization,
  virtualizationThreshold = 100,
  autoHeight = false,
  height,
  enableColumnResizing = false,
  enableColumnOrdering = false,
  initialState,
  storageKey,
  storageVersion = 1,
  state,
  onStateChange,
  apiRef,
  onEvent,
  onRowClick,
  onRowDoubleClick,
  onRowSelectionChange,
  loading = false,
  emptyMessage,
  error,
  density,
  onDensityChange,
  showToolbar = true,
  toolbarConfig,
  slots,
  slotProps,
  showPagination = true,
  paginationConfig,
  serverSide = false,
  serverSideHandlers,
  sx,
  tableContainerSx,
  className,
  renderSubComponent,
  getRowId,
  autoResetPageIndex = true,
  debug = false,
  enableEditing = false,
  enableCellSelection = false,
  enableListView = false,
  renderListViewItem,
  editMode = 'cell',
  onEditingRowSave,
  onEditingRowCancel,
  enableRowNumbering = false,
  stickyPagination = false,
  enableFooter = false,
  footerConfig,
  enableInfiniteScroll = false,
  onLoadMore,
  hasMore = false,
  loadingMore = false,
  enableGrouping = false,
  groupedColumns = EMPTY_GROUPED_COLUMNS,
  onGroupChange,
  rowReordering = false,
  onRowOrderChange,
  columnGroupingModel,
  columnGroupHeaderHeight,
  localeText,
  getRowClassName,
  getCellClassName,
}: TanTableProps<TData>): JSX.Element {
  const [view, setView] = React.useState<'grid' | 'list'>('grid');

  const locale = React.useMemo(
    () =>
      localeText
        ? { ...TANTABLE_DEFAULT_LOCALE_TEXT, ...localeText }
        : TANTABLE_DEFAULT_LOCALE_TEXT,
    [localeText],
  );

  // density can be controlled by caller or managed internally; similar to an
  // uncontrolled component pattern. react-doctor flags the previous
  // useEffect that synced prop -> state, so we compute derived value inline
  // and update internal state only when uncontrolled.
  const [preferences] = React.useState(() => readPreferences(storageKey, storageVersion));
  const isControlledDensity = density !== undefined || state?.density !== undefined;
  const [internalDensity, setInternalDensity] = React.useState<Density>(
    preferences.density ?? initialState?.density ?? 'standard',
  );
  const currentDensity = density ?? state?.density ?? internalDensity;
  const events = useTableEvents<TData>({ onEvent });

  const handleDensityChange = (newDensity: Density) => {
    if (!isControlledDensity) {
      setInternalDensity(newDensity);
    }
    events.emit({ type: 'densityChange', density: newDensity });
    onDensityChange?.(newDensity);
  };

  // editing state managed by custom hook
  const editing = useEditingState<TData>({
    editMode,
    onEditingRowSave,
    onEditingRowCancel,
  });

  const handleStartRowEdit = React.useCallback(
    (row: Row<TData>) => {
      events.emit({ type: 'rowEditStart', rowId: row.id, rowData: row.original });
      editing.startRowEdit(row);
    },
    [events, editing],
  );

  const handleStartCellEdit = React.useCallback(
    (row: Row<TData>, colId: string) => {
      const column = row.getAllCells().find((cell) => cell.column.id === colId)?.column
        .columnDef as TanTableColumnDef<TData> | undefined;
      if (!column?.accessorKey || column.cellType === 'action') return;
      const { editable } = column;
      if (typeof editable === 'function' ? !editable(row) : editable === false) return;
      events.emit({ type: 'cellEditStart', rowId: row.id, colId, rowData: row.original });
      editing.startCellEdit(row, colId);
    },
    [events, editing],
  );

  const handleSaveEdit = React.useCallback(
    (row: Row<TData>) => {
      if (!editing.validate(row)) return;
      const changes = { ...editing.editingData } as Partial<TData>;
      const merged = { ...row.original, ...changes } as TData;

      events.emit({
        type: 'editSave',
        mode: editMode,
        rowId: row.id,
        rowData: merged,
        changes,
        editingCellId: editing.editingCellId,
      });

      editing.save(row);
    },
    [events, editMode, editing],
  );

  const handleCancelEdit = React.useCallback(() => {
    events.emit({
      type: 'editCancel',
      mode: editMode,
      editingRowId: editing.editingRowId,
      editingCellId: editing.editingCellId,
    });

    editing.cancel();
  }, [events, editMode, editing]);

  const editingWithEvents = React.useMemo(
    () => ({
      ...editing,
      startRowEdit: handleStartRowEdit,
      startCellEdit: handleStartCellEdit,
      save: handleSaveEdit,
      cancel: handleCancelEdit,
    }),
    [editing, handleStartRowEdit, handleStartCellEdit, handleSaveEdit, handleCancelEdit],
  );

  // serverSide: fetched rows replace the `data` prop once the first response lands
  const serverFetch = serverSide ? serverSideHandlers?.onFetchData : undefined;
  const [serverRows, setServerRows] = React.useState<TData[] | null>(null);
  const [serverTotalRows, setServerTotalRows] = React.useState<number | null>(null);
  const [serverLoading, setServerLoading] = React.useState(false);
  const isLoading = loading || serverLoading;
  const displayData = serverRows ?? data ?? [];
  const serverTotal = serverFetch
    ? (serverTotalRows ?? serverSideHandlers?.totalRowCount ?? null)
    : null;

  const tableContainerRef = React.useRef<HTMLDivElement>(null);
  const tableRef = React.useRef<TanStackTable<TData> | null>(null);

  // Enhance columns with cell renderers based on cellType (delegated to hook)
  // Keep column renderers mounted while the editing draft changes.
  const [EditingContext] = React.useState(() => React.createContext(editingWithEvents));
  const enhancedColumns = useEnhancedColumns<TData>(columns, EditingContext);

  const controlledTableState = React.useMemo<TableState | undefined>(() => {
    if (!state && !enableGrouping) return undefined;

    return {
      ...(state || {}),
      ...(enableGrouping ? { grouping: groupedColumns } : {}),
    } as TableState;
  }, [state, enableGrouping, groupedColumns]);

  // Create table instance
  const table = useReactTable({
    data: displayData,
    columns: enhancedColumns as TanStackColumnDef<TData, unknown>[],
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getFilteredRowModel: enableColumnFilters || enableGlobalFilter ? filterRows : undefined,
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    getExpandedRowModel: enableExpanding ? getExpandedRowModel() : undefined,
    getGroupedRowModel: enableGrouping ? getGroupedRowModel() : undefined,
    enableRowSelection,
    enableMultiRowSelection,
    enableSorting,
    enableMultiSort,
    enableColumnFilters,
    enableGlobalFilter,
    globalFilterFn: matchesSearch,
    enablePinning: true,
    enableColumnResizing,
    columnResizeMode: 'onChange',
    getRowId,
    autoResetPageIndex: serverFetch ? false : autoResetPageIndex,
    debugTable: debug,
    debugHeaders: debug,
    debugColumns: debug,
    initialState: { ...initialState, ...preferences },
    state: controlledTableState,
    onStateChange: (updater: TableState | ((prev: TableState) => TableState)) => {
      // Handle grouping changes
      if (enableGrouping && onGroupChange) {
        const currentGrouping = table.getState().grouping;
        onGroupChange(currentGrouping);
      }

      const previous = table.getState();
      let next: TableState;
      try {
        next = typeof updater === 'function' ? updater(previous) : updater;
      } catch (e) {
        console.error('[TanTable] Failed to compute state from updater:', e);
        return;
      }
      if (next.rowSelection !== previous.rowSelection) {
        const selectedRows = table
          .getCoreRowModel()
          .flatRows.filter((row) => next.rowSelection[row.id])
          .map((row) => row.original);
        onRowSelectionChange?.(selectedRows);
        events.emit({ type: 'rowSelectionChange', selectedRows });
      }
      const tanState = { ...next, density: currentDensity };
      events.emit({ type: 'stateChange', state: tanState });
      onStateChange?.(tanState);
    },
    manualPagination: serverSide,
    manualSorting: serverSide,
    manualFiltering: serverSide,
    pageCount:
      serverFetch && serverTotal != null
        ? Math.ceil(serverTotal / (tableRef.current?.getState().pagination.pageSize ?? 10))
        : serverSide && serverSideHandlers?.totalRowCount
          ? Math.ceil(serverSideHandlers.totalRowCount / (state?.pagination?.pageSize || 10))
          : undefined,
  });
  tableRef.current = table;

  // serverSide fetch: on mount and whenever pagination, sorting, columnFilters
  // or globalFilter change; identical params are skipped.
  const serverParams: ServerSideParams | undefined = serverFetch
    ? {
        pagination: table.getState().pagination,
        sorting: table.getState().sorting,
        columnFilters: table.getState().columnFilters,
        filterLinkOperator: filterLink(table.getState()),
        globalFilter: String(table.getState().globalFilter ?? ''),
      }
    : undefined;
  const serverParamsKey = serverParams ? JSON.stringify(serverParams) : '';
  const fetchRequestIdRef = React.useRef(0);
  const lastFetchParamsKeyRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!serverFetch || !serverParams) return;
    if (lastFetchParamsKeyRef.current === serverParamsKey) return;
    lastFetchParamsKeyRef.current = serverParamsKey;
    const requestId = ++fetchRequestIdRef.current;
    setServerLoading(true);
    serverFetch(serverParams)
      .then((response) => {
        if (requestId !== fetchRequestIdRef.current) return; // ignore out-of-order response
        setServerRows(response.data);
        setServerTotalRows(response.totalRowCount);
        setServerLoading(false);
      })
      .catch((err) => {
        if (requestId !== fetchRequestIdRef.current) return;
        setServerLoading(false);
        console.error('[TanTable] serverSide onFetchData failed:', err);
      });
    // serverParams is captured at render time and always matches serverParamsKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverFetch, serverParamsKey]);

  useTablePreferences(
    storageKey,
    storageVersion,
    table.getState(),
    currentDensity,
    tableContainerRef,
    loading,
  );

  // Density styles - defined at module scope for consistency
  const cellPadding =
    currentDensity === 'compact'
      ? '4px 8px'
      : currentDensity === 'comfortable'
        ? '12px 16px'
        : '8px 16px';

  const auxiliaryColumnsWidth =
    (enableRowNumbering ? 50 : 0) +
    (enableExpanding ? 48 : 0) +
    (enableRowSelection ? 48 : 0) +
    (rowReordering ? 40 : 0);
  const totalTableWidth = table.getTotalSize() + auxiliaryColumnsWidth;

  // Decide whether to virtualize: explicit prop > automatic threshold.
  // autoHeight overrides virtualization - when true, table grows to content height
  const renderedRowCount = table.getRowModel().rows.length;
  const thresholdBasedVirtualization = renderedRowCount >= virtualizationThreshold;
  const effectiveVirtualization = autoHeight
    ? false
    : (enableVirtualization ?? thresholdBasedVirtualization);

  // Container height for virtualization must be controlled to avoid growth on page-size changes.
  const containerMaxHeight = autoHeight ? undefined : (height ?? 600);

  const virtualizerRef = React.useRef<Virtualizer<HTMLElement, Element> | null>(null);

  const paginationPageIndex = table.getState().pagination.pageIndex;
  const paginationPageSize = table.getState().pagination.pageSize;
  const paginationStateRef = React.useRef({
    pageIndex: paginationPageIndex,
    pageSize: paginationPageSize,
  });

  useEffect(() => {
    const previous = paginationStateRef.current;

    if (paginationPageIndex !== previous.pageIndex) {
      events.emit({ type: 'pageChange', pageIndex: paginationPageIndex });
    }

    if (paginationPageSize !== previous.pageSize) {
      events.emit({ type: 'pageSizeChange', pageSize: paginationPageSize });
    }

    paginationStateRef.current = {
      pageIndex: paginationPageIndex,
      pageSize: paginationPageSize,
    };
  }, [paginationPageIndex, paginationPageSize, events]);

  const previousPage = React.useRef([paginationPageIndex, paginationPageSize]);
  useEffect(() => {
    const [index, size] = previousPage.current;
    previousPage.current = [paginationPageIndex, paginationPageSize];
    if (index === paginationPageIndex && size === paginationPageSize) return;
    if (!effectiveVirtualization || !enablePagination) return;

    const container = tableContainerRef.current;
    if (container && container.scrollTop !== 0) {
      container.scrollTop = 0;
    }

    const frameId = requestAnimationFrame(() => {
      virtualizerRef.current?.scrollToOffset(0);
      virtualizerRef.current?.measure();
    });

    return () => cancelAnimationFrame(frameId);
  }, [effectiveVirtualization, enablePagination, paginationPageIndex, paginationPageSize]);

  // Infinite scroll handler
  React.useEffect(() => {
    if (!enableInfiniteScroll || !onLoadMore || !hasMore || loadingMore) return;

    const container = tableContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollHeight - scrollTop - clientHeight < 100) {
        events.emit({ type: 'loadMoreRequested' });
        onLoadMore();
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [enableInfiniteScroll, onLoadMore, hasMore, loadingMore, events]);

  // navigation & selection hook (depends on table instance, so created here)
  const navigation = useCellNavigation<TData>({
    table,
    enableCellSelection,
    enableEditing,
    editMode,
    isEditing: editingWithEvents.isEditing,
    canUndo: editingWithEvents.canUndo,
    canRedo: editingWithEvents.canRedo,
    onUndo: editingWithEvents.undo,
    onRedo: editingWithEvents.redo,
    onStartCellEdit: (rowId, colId) => {
      const row = table.getRowModel().rows.find((r) => r.id === rowId);
      if (row) {
        handleStartCellEdit(row, colId);
      }
    },
    onCancelEdit: () => {
      handleCancelEdit();
    },
  });

  // row reorder hook
  const reorder = useRowReorder<TData>({
    enabled: rowReordering,
    onReorder: (newRowOrder) => {
      events.emit({ type: 'rowOrderChange', newRowOrder });
      onRowOrderChange?.(newRowOrder);
    },
  });

  const handleRowClick = React.useCallback(
    (row: Row<TData>) => {
      events.emit({ type: 'rowClick', rowId: row.id, rowData: row.original });
      onRowClick?.(row);
    },
    [events, onRowClick],
  );

  const handleRowDoubleClick = React.useCallback(
    (row: Row<TData>) => {
      events.emit({ type: 'rowDoubleClick', rowId: row.id, rowData: row.original });
      onRowDoubleClick?.(row);
    },
    [events, onRowDoubleClick],
  );

  const handleExportData = React.useCallback(
    async (format: TanTableExportFormat, options?: Partial<ExportOptions>) => {
      const { exportToCSV, exportToExcel, exportToJSON, exportToPDF, printTable } =
        await import('../utils/exporters');
      switch (format) {
        case 'csv':
          exportToCSV(table, options);
          break;
        case 'excel':
          exportToExcel(table, options);
          break;
        case 'json':
          exportToJSON(table, options);
          break;
        case 'pdf':
          exportToPDF(table, options);
          break;
        case 'print':
          printTable(table);
          break;
      }
    },
    [table],
  );

  const tableApi = React.useMemo<TanTableApiRef<TData>>(
    () => ({
      getTable: () => table,
      getState: () =>
        ({
          ...(table.getState() as unknown as object),
          density: currentDensity,
        }) as TanTableState,
      setPage: (pageIndex) => {
        table.setPageIndex(pageIndex);
      },
      setPageSize: (pageSize) => {
        table.setPageSize(pageSize);
      },
      setGlobalFilter: (value) => {
        table.setGlobalFilter(value);
      },
      resetSorting: () => {
        table.resetSorting();
      },
      getSelectedRows: () => table.getSelectedRowModel().rows.map((row) => row.original),
      scrollToTop: () => {
        const container = tableContainerRef.current;
        if (container) {
          container.scrollTop = 0;
        }
        virtualizerRef.current?.scrollToOffset(0);
      },
      exportData: handleExportData,
      events,
    }),
    [table, currentDensity, handleExportData, events],
  );

  React.useEffect(() => {
    if (!apiRef) return;

    apiRef.current = tableApi;

    return () => {
      apiRef.current = null;
    };
  }, [apiRef, tableApi]);

  const ToolbarSlot = (slots?.toolbar ?? LazyTableToolbar) as React.ComponentType<
    TanTableToolbarSlotProps<TData>
  >;
  const PaginationSlot = (slots?.pagination ?? LazyTablePagination) as React.ComponentType<
    TanTablePaginationSlotProps<TData>
  >;
  const EmptyStateSlot = (slots?.emptyState ?? DefaultEmptyState) as React.ComponentType<
    TanTableEmptyStateSlotProps<TData>
  >;

  const emptyStateColSpan =
    table.getAllColumns().length +
    (enableRowNumbering ? 1 : 0) +
    (enableRowSelection ? 1 : 0) +
    (enableExpanding ? 1 : 0) +
    (rowReordering ? 1 : 0);

  const resolvedToolbarProps = React.useMemo<TanTableToolbarSlotProps<TData>>(
    () => ({
      table,
      config: toolbarConfig,
      density: currentDensity,
      onDensityChange: handleDensityChange,
      view,
      onViewChange: setView,
      enableListView,
      ...(slotProps?.toolbar || {}),
    }),
    [
      table,
      toolbarConfig,
      currentDensity,
      handleDensityChange,
      view,
      setView,
      enableListView,
      slotProps,
    ],
  );

  const resolvedPaginationProps = React.useMemo<TanTablePaginationSlotProps<TData>>(
    () => ({
      table,
      config: paginationConfig,
      serverRowCount: serverFetch && serverTotal != null ? serverTotal : undefined,
      ...(slotProps?.pagination || {}),
    }),
    [table, paginationConfig, slotProps, serverFetch, serverTotal],
  );

  const resolvedEmptyStateProps = React.useMemo<TanTableEmptyStateSlotProps<TData>>(
    () => ({
      table,
      emptyMessage: emptyMessage ?? locale.noRowsLabel,
      colSpan: emptyStateColSpan,
      ...(slotProps?.emptyState || {}),
    }),
    [table, emptyMessage, locale.noRowsLabel, emptyStateColSpan, slotProps],
  );

  // column grouping state
  const columnGroupingState = React.useMemo(() => {
    if (!columnGroupingModel || columnGroupingModel.length === 0) return undefined;
    const columnIds = table.getAllLeafColumns().map((c) => c.id);
    return parseColumnGrouping({ model: columnGroupingModel, columnIds });
  }, [columnGroupingModel, table]);

  // Scroll into view when selection changes
  const tableRows = table.getRowModel().rows;
  const tableColumns = table.getVisibleLeafColumns();
  useEffect(() => {
    const sel = navigation.selectedCell;
    if (!sel) return;

    if (effectiveVirtualization) {
      const rowIndex = tableRows.findIndex((r) => r.id === sel.rowId);
      if (rowIndex !== -1) {
        virtualizerRef.current?.scrollToIndex(rowIndex);
      }
    }

    const frameId = requestAnimationFrame(() => {
      const container = tableContainerRef.current;
      const cellElement = container?.querySelector<HTMLElement>(
        `td[data-row-id="${CSS.escape(sel.rowId)}"][data-col-id="${CSS.escape(sel.colId)}"]`,
      );

      if (cellElement) {
        const active = document.activeElement;
        if (
          active === container?.closest('[role="region"]') ||
          (active?.matches('td[data-col-id]') && container?.contains(active))
        ) {
          cellElement.focus({ preventScroll: true });
        }
        cellElement.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });

    return () => cancelAnimationFrame(frameId);
  }, [navigation.selectedCell, effectiveVirtualization, tableRows, tableColumns]);

  const renderRows = (visibleRows: Row<TData>[], start = 0) => (
    <EditingContext.Provider value={editingWithEvents}>
      <RowRenderer<TData>
        table={table}
        rows={visibleRows}
        enableExpanding={enableExpanding}
        enableRowSelection={Boolean(enableRowSelection)}
        enableCellSelection={enableCellSelection}
        enableEditing={enableEditing}
        enableListView={enableListView}
        enableRowNumbering={enableRowNumbering}
        enableRowReordering={rowReordering}
        renderListViewItem={renderListViewItem}
        editMode={editMode}
        currentDensity={currentDensity}
        cellPadding={cellPadding}
        selectedCell={navigation.selectedCell}
        setSelectedCell={navigation.setSelectedCell}
        startRowEdit={handleStartRowEdit}
        startCellEdit={handleStartCellEdit}
        renderSubComponent={renderSubComponent}
        onRowClick={handleRowClick}
        onRowDoubleClick={handleRowDoubleClick}
        virtualRowStartIndex={start}
        dragState={reorder.dragState}
        onDragStart={reorder.handlers.handleDragStart}
        onDragOver={reorder.handlers.handleDragOver}
        onDragLeave={reorder.handlers.handleDragLeave}
        onDrop={(e, rowId) => reorder.handlers.handleDrop(e, rowId, visibleRows)}
        onDragEnd={reorder.handlers.handleDragEnd}
        getRowStyle={reorder.getRowStyle}
        getRowClassName={getRowClassName}
        getCellClassName={getCellClassName}
      />
    </EditingContext.Provider>
  );

  // Error state
  if (error) {
    return (
      <LocaleTextProvider localeText={localeText}>
        <Paper sx={{ p: 3, textAlign: 'center', ...sx }} className={className}>
          <Typography color="error" variant="h6">
            {typeof error === 'string' ? error : locale.errorMessage}
          </Typography>
        </Paper>
      </LocaleTextProvider>
    );
  }

  return (
    <LocaleTextProvider localeText={localeText}>
      <TanTableApiProvider<TData> value={tableApi}>
        <Box
          sx={sx}
          className={className}
          tabIndex={0}
          onKeyDown={navigation.handleKeyDown}
          role="region"
          aria-label={locale.tableAriaLabel}
        >
          {showToolbar && (
            <ErrorBoundary>
              <Suspense fallback={null}>
                <ToolbarSlot {...resolvedToolbarProps} />
              </Suspense>
            </ErrorBoundary>
          )}

          <Box
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              height: effectiveVirtualization ? containerMaxHeight : undefined,
              maxHeight: effectiveVirtualization ? containerMaxHeight : undefined,
            }}
          >
            <TableContainer
              component={Paper}
              ref={tableContainerRef}
              sx={{
                flex: effectiveVirtualization ? 1 : stickyPagination ? 1 : 'none',
                minHeight: effectiveVirtualization ? 0 : undefined,
                overflow: 'auto',
                ...(tableContainerSx || {}),
              }}
            >
              <Table
                aria-label={toolbarConfig?.title || locale.tableAriaLabel}
                size={currentDensity === 'compact' ? 'small' : 'medium'}
                stickyHeader
                sx={{
                  tableLayout: 'fixed',
                  width: totalTableWidth,
                  minWidth: '100%',
                }}
              >
                <TableHeaderComponent
                  table={table}
                  cellPadding={cellPadding}
                  enableExpanding={enableExpanding}
                  enableRowSelection={Boolean(enableRowSelection)}
                  enableMultiRowSelection={enableMultiRowSelection}
                  enableColumnResizing={enableColumnResizing}
                  enableColumnOrdering={enableColumnOrdering}
                  enableRowNumbering={enableRowNumbering}
                  enableRowReordering={rowReordering}
                  currentDensity={currentDensity}
                  columnGroupingState={columnGroupingState}
                  columnGroupHeaderHeight={columnGroupHeaderHeight}
                />

                <TableBody>
                  {isLoading ? (
                    <SkeletonRows<TData>
                      count={table.getState().pagination.pageSize || 10}
                      enableExpanding={enableExpanding}
                      enableRowSelection={Boolean(enableRowSelection)}
                      enableRowNumbering={enableRowNumbering}
                      cellPadding={cellPadding}
                      columns={table.getVisibleLeafColumns()}
                    />
                  ) : tableRows.length === 0 ? (
                    <EmptyStateSlot {...resolvedEmptyStateProps} />
                  ) : effectiveVirtualization ? (
                    <Suspense fallback={null}>
                      <VirtualRows
                        count={tableRows.length}
                        containerRef={tableContainerRef}
                        virtualizerRef={virtualizerRef}
                        density={currentDensity}
                        colSpan={
                          tableColumns.length +
                          (enableRowNumbering ? 1 : 0) +
                          (enableRowSelection ? 1 : 0) +
                          (enableExpanding ? 1 : 0) +
                          (rowReordering ? 1 : 0)
                        }
                      >
                        {(start, end) => renderRows(tableRows.slice(start, end), start)}
                      </VirtualRows>
                    </Suspense>
                  ) : (
                    renderRows(tableRows)
                  )}
                </TableBody>
                {enableFooter && (
                  <TableFooterComponent
                    table={table}
                    enableRowNumbering={enableRowNumbering}
                    enableRowSelection={Boolean(enableRowSelection)}
                    enableExpanding={enableExpanding}
                    cellPadding={cellPadding}
                    footerConfig={footerConfig}
                  />
                )}
              </Table>
              {enableInfiniteScroll && loadingMore && (
                <Box sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Loading more...
                  </Typography>
                </Box>
              )}
            </TableContainer>

            {showPagination && enablePagination && !isLoading && (
              <Box
                sx={{
                  position: stickyPagination ? 'sticky' : 'relative',
                  bottom: stickyPagination ? 0 : 'auto',
                  backgroundColor: 'background.paper',
                  zIndex: stickyPagination ? 1 : 'auto',
                  borderTop: stickyPagination ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <ErrorBoundary>
                  <Suspense fallback={null}>
                    <PaginationSlot {...resolvedPaginationProps} />
                  </Suspense>
                </ErrorBoundary>
              </Box>
            )}
          </Box>
        </Box>
      </TanTableApiProvider>
    </LocaleTextProvider>
  );
}
