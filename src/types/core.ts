import type { ComponentType, MutableRefObject, ReactNode } from 'react';
import type {
  Row,
  Table,
  Cell,
  Column,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  ColumnOrderState,
  ColumnPinningState,
  ExpandedState,
  RowSelectionState,
  PaginationState,
} from '@tanstack/react-table';
import type {
  ToolbarConfig,
  PaginationConfig,
  ServerSideHandlers,
  ExportFormat,
  ExportOptions,
} from './toolbar';
import type { TanTableColumnDef } from './columns';
import type { TanTableLocaleText } from './localeText';
import { SxProps, Theme } from '@mui/material/styles';

export type Density = 'compact' | 'standard' | 'comfortable';

export interface TanTableRowParams<TData> {
  id: string;
  row: TData;
  columns: TanTableColumnDef<TData>[];
  rowIndex: number;
}

export interface TanTableCellParams<TData, Value = unknown> {
  id: string;
  row: Row<TData>;
  cell: Cell<TData, Value>;
  column: Column<TData, Value>;
  value: Value;
  rowIndex: number;
  colIndex: number;
}

export type TanTableExportFormat = ExportFormat | 'print';

export type TanTableEventType =
  | 'stateChange'
  | 'rowSelectionChange'
  | 'rowClick'
  | 'rowDoubleClick'
  | 'pageChange'
  | 'pageSizeChange'
  | 'rowOrderChange'
  | 'densityChange'
  | 'rowEditStart'
  | 'cellEditStart'
  | 'editSave'
  | 'editCancel'
  | 'loadMoreRequested';

export type TanTableEvent<TData> =
  | {
      type: 'stateChange';
      state: TanTableState;
    }
  | {
      type: 'rowSelectionChange';
      selectedRows: TData[];
    }
  | {
      type: 'rowClick';
      rowId: string;
      rowData: TData;
    }
  | {
      type: 'rowDoubleClick';
      rowId: string;
      rowData: TData;
    }
  | {
      type: 'pageChange';
      pageIndex: number;
    }
  | {
      type: 'pageSizeChange';
      pageSize: number;
    }
  | {
      type: 'rowOrderChange';
      newRowOrder: TData[];
    }
  | {
      type: 'densityChange';
      density: Density;
    }
  | {
      type: 'rowEditStart';
      rowId: string;
      rowData: TData;
    }
  | {
      type: 'cellEditStart';
      rowId: string;
      colId: string;
      rowData: TData;
    }
  | {
      type: 'editSave';
      mode: 'cell' | 'row';
      rowId: string;
      rowData: TData;
      changes: Partial<TData>;
      editingCellId: string | null;
    }
  | {
      type: 'editCancel';
      mode: 'cell' | 'row';
      editingRowId: string | null;
      editingCellId: string | null;
    }
  | {
      type: 'loadMoreRequested';
    };

export type TanTableEventHandler<TData> = (event: TanTableEvent<TData>) => void;

export interface TanTableEventApi<TData> {
  emit: (event: TanTableEvent<TData>) => void;
  subscribe: (handler: TanTableEventHandler<TData>) => () => void;
  subscribeTo: (type: TanTableEventType, handler: TanTableEventHandler<TData>) => () => void;
  unsubscribe: (handler: TanTableEventHandler<TData>) => void;
}

export interface TanTableApiRef<TData> {
  getTable: () => Table<TData>;
  getState: () => TanTableState;
  setPage: (pageIndex: number) => void;
  setPageSize: (pageSize: number) => void;
  setGlobalFilter: (value: string) => void;
  resetSorting: () => void;
  getSelectedRows: () => TData[];
  scrollToTop: () => void;
  exportData: (format: TanTableExportFormat, options?: Partial<ExportOptions>) => void;
  events: TanTableEventApi<TData>;
}

export interface TanTableToolbarSlotProps<TData> {
  table: Table<TData>;
  config?: ToolbarConfig<TData>;
  density?: Density;
  onDensityChange?: (density: Density) => void;
  view?: 'grid' | 'list';
  onViewChange?: (view: 'grid' | 'list') => void;
  enableListView?: boolean;
}

export interface TanTablePaginationSlotProps<TData> {
  table: Table<TData>;
  config?: PaginationConfig;
  /** Server-side total row count; overrides the local filtered row count when set. */
  serverRowCount?: number;
}

export interface TanTableEmptyStateSlotProps<TData> {
  table: Table<TData>;
  emptyMessage: ReactNode;
  colSpan: number;
}

export interface TanTableSlots<TData> {
  toolbar?: ComponentType<TanTableToolbarSlotProps<TData>>;
  pagination?: ComponentType<TanTablePaginationSlotProps<TData>>;
  emptyState?: ComponentType<TanTableEmptyStateSlotProps<TData>>;
}

export interface TanTableSlotProps<TData> {
  toolbar?: Partial<Omit<TanTableToolbarSlotProps<TData>, 'table'>>;
  pagination?: Partial<Omit<TanTablePaginationSlotProps<TData>, 'table'>>;
  emptyState?: Partial<Omit<TanTableEmptyStateSlotProps<TData>, 'table'>>;
}

export interface TanTableProps<TData> {
  /** Table data array */
  data: TData[];
  /** Column definitions */
  columns: TanTableColumnDef<TData>[];
  /** Enable row selection */
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  /** Enable multi-row selection */
  enableMultiRowSelection?: boolean;
  /** Enable sorting */
  enableSorting?: boolean;
  /** Enable multi-column sorting */
  enableMultiSort?: boolean;
  /** Enable column filters */
  enableColumnFilters?: boolean;
  /** Enable global filter */
  enableGlobalFilter?: boolean;
  /** Enable pagination */
  enablePagination?: boolean;
  /** Enable column resizing */
  enableColumnResizing?: boolean;
  /** Enable column reordering */
  enableColumnOrdering?: boolean;
  /** Enable column pinning */
  enableColumnPinning?: boolean;
  /** Enable row expansion */
  enableExpanding?: boolean;
  /** Force virtualization on/off. If undefined, it is enabled automatically based on `virtualizationThreshold`. */
  enableVirtualization?: boolean;
  /** Row-count threshold to auto-enable virtualization when `enableVirtualization` is not provided. */
  virtualizationThreshold?: number;
  /** Enable auto-height mode - table grows to content height (disables virtualization) */
  autoHeight?: boolean;
  /** Fixed height for the table container (used when virtualization is enabled) */
  height?: number | string;
  /** Initial state */
  initialState?: Partial<TanTableState>;
  /** Persist table preferences locally. Use a distinct key per table and user. */
  storageKey?: string;
  /** Increment to discard saved preferences after a schema change. */
  storageVersion?: number;
  /** Controlled state */
  state?: Partial<TanTableState>;
  /** State change callbacks */
  onStateChange?: (state: TanTableState) => void;
  /** Public API reference for imperative control */
  apiRef?: MutableRefObject<TanTableApiRef<TData> | null>;
  /** Global event stream callback */
  onEvent?: TanTableEventHandler<TData>;
  /** Row click handler */
  onRowClick?: (row: Row<TData>) => void;
  /** Row double click handler */
  onRowDoubleClick?: (row: Row<TData>) => void;
  /** Selection change handler */
  onRowSelectionChange?: (selectedRows: TData[]) => void;
  /** Loading state */
  loading?: boolean;
  /** Empty state message */
  emptyMessage?: ReactNode;
  /** Error state */
  error?: Error | string;
  /** Table density */
  density?: Density;
  /** Callback for when density changes via toolbar */
  onDensityChange?: (density: Density) => void;
  /** Show toolbar */
  showToolbar?: boolean;
  /** Toolbar configuration */
  toolbarConfig?: ToolbarConfig<TData>;
  /** Replace internal toolbar/pagination/empty-state components */
  slots?: TanTableSlots<TData>;
  /** Additional props for toolbar/pagination/empty-state slots */
  slotProps?: TanTableSlotProps<TData>;
  /** Show pagination */
  showPagination?: boolean;
  /** Pagination configuration */
  paginationConfig?: PaginationConfig;
  /** Server-side mode */
  serverSide?: boolean;
  /** Server-side handlers */
  serverSideHandlers?: ServerSideHandlers<TData>;
  /** Custom styles */
  sx?: SxProps<Theme>;
  /** Styles applied to the internal TableContainer (useful when wrapping the table in a fixed-height Box) */
  tableContainerSx?: SxProps<Theme>;
  /** Custom class name */
  className?: string;
  /** Render sub-component for expanded rows */
  renderSubComponent?: (props: { row: Row<TData> }) => ReactNode;
  /** Get row ID */
  getRowId?: (originalRow: TData, index: number) => string;
  /** Auto-reset page index */
  autoResetPageIndex?: boolean;
  /** Debug mode */
  debug?: boolean;
  /** Enable editing */
  enableEditing?: boolean;
  /** Enable cell selection */
  enableCellSelection?: boolean;
  /** Enable list view */
  enableListView?: boolean;
  /** Render list view item */
  renderListViewItem?: (row: Row<TData>) => ReactNode;
  /** Edit mode */
  editMode?: 'cell' | 'row';
  /** Callback when row edit is saved */
  onEditingRowSave?: (row: TData) => Promise<void> | void;
  /** Callback when row edit is cancelled */
  onEditingRowCancel?: () => void;
  /** Enable row numbering - shows row number in first column */
  enableRowNumbering?: boolean;
  /** Enable sticky pagination - keeps pagination visible while scrolling */
  stickyPagination?: boolean;
  /** Enable footer with totals - shows sum/avg/count for numeric columns */
  enableFooter?: boolean;
  /** Footer configuration - define aggregation functions per column */
  footerConfig?: FooterConfig;
  /** Enable infinite scroll - loads more data when scrolling to bottom */
  enableInfiniteScroll?: boolean;
  /** Callback when user scrolls to bottom (for loading more data) */
  onLoadMore?: () => void | Promise<void>;
  /** Whether more data is available to load */
  hasMore?: boolean;
  /** Loading state for infinite scroll */
  loadingMore?: boolean;
  /** Enable grouping - allows grouping rows by column values */
  enableGrouping?: boolean;
  /** Grouped columns */
  groupedColumns?: string[];
  /** Callback when group changes */
  onGroupChange?: (groupedColumns: string[]) => void;
  /** Enable row reordering - allows dragging rows to reorder */
  rowReordering?: boolean;
  /** Callback when row order changes */
  onRowOrderChange?: (newRowOrder: TData[]) => void;
  /** Column grouping model for organizing columns into groups */
  columnGroupingModel?: import('./columnGrouping').ColumnGroupingModel;
  /** Height of column group headers */
  columnGroupHeaderHeight?: number;
  /** Locale text overrides for internationalization */
  localeText?: Partial<TanTableLocaleText>;
  /** Apply CSS classes to rows. Similar to MUI DataGrid getRowClassName */
  getRowClassName?: (params: TanTableRowParams<TData>) => string;
  /** Apply CSS classes to all cells. Similar to MUI DataGrid getCellClassName */
  getCellClassName?: (params: TanTableCellParams<TData, unknown>) => string;
}

export interface TanTableState {
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  filterLinkOperator?: 'and' | 'or';
  globalFilter: string;
  columnVisibility: VisibilityState;
  columnOrder: ColumnOrderState;
  columnPinning: ColumnPinningState;
  columnSizing?: Record<string, number>;
  expanded: ExpandedState;
  rowSelection: RowSelectionState;
  pagination: PaginationState;
  grouping: string[];
  density: Density;
}

export type FooterAggregation = 'sum' | 'avg' | 'count' | 'min' | 'max' | 'none';

export interface ColumnFooterConfig {
  /** Aggregation type for this column */
  aggregation?: FooterAggregation;
  /** Custom label for the footer */
  label?: string;
  /** Custom formatter for the value */
  format?: (value: number) => string;
}

export interface FooterConfig {
  /** Footer title (default: "Totals") */
  title?: string;
  /** Per-column footer configuration */
  columns?: Partial<Record<string, ColumnFooterConfig>>;
  /** Show count row */
  showCount?: boolean;
  /** Show only for numeric columns */
  numericOnly?: boolean;
}

// Types exported by declaration.
