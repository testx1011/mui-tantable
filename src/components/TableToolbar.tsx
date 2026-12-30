import { lazy, Suspense, useId, useReducer } from 'react';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import FilterListIcon from '@mui/icons-material/FilterList';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ViewHeadlineIcon from '@mui/icons-material/ViewHeadline';
import { ErrorBoundary } from './ErrorBoundary';
import { ExpandableSearch } from './table-toolbar/ExpandableSearch';
import type { TanTableToolbarSlotProps } from '../types/core';
import { ColumnVisibilityMenu } from './table-toolbar/ColumnVisibilityMenu';
import { DensityMenu } from './table-toolbar/DensityMenu';
import { ViewSwitcher } from './table-toolbar/ViewSwitcher';
import { useLocaleText } from '../hooks/useLocaleText';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';

const FilterPanel = lazy(() =>
  import('./filters/FilterPanel').then(({ FilterPanel }) => ({ default: FilterPanel })),
) as typeof import('./filters/FilterPanel').FilterPanel;

const ExportMenu = lazy(
  () => import('./table-toolbar/ToolbarExportMenu'),
) as typeof import('./table-toolbar/ToolbarExportMenu').default;

export type TableToolbarProps<TData> = TanTableToolbarSlotProps<TData>;

export function TableToolbar<TData>({
  table,
  config,
  density,
  onDensityChange,
  view,
  onViewChange,
  enableListView,
}: TableToolbarProps<TData>): React.ReactElement {
  const {
    showSearch = true,
    searchPlaceholder,
    showColumnVisibility = true,
    showExport = true,
    showDensity = true,
    showViewSwitcher = true,
    exportFormats = ['csv', 'excel', 'json'],
    customActions = [],
    title,
    subtitle,
  } = config || {};

  const locale = useLocaleText();

  // grouping toolbar UI state into a single reducer helps avoid
  // multiple related useState calls and satisfies react-doctor’s
  // prefer-useReducer rule.
  type State = {
    columnMenuAnchor: HTMLElement | null;
    exportMenuAnchor: HTMLElement | null;
    densityMenuAnchor: HTMLElement | null;
    filterAnchorEl: HTMLElement | null;
    columnSearch: string;
  };

  type Action =
    | { type: 'openColumn'; anchor: HTMLElement }
    | { type: 'closeColumn' }
    | { type: 'openExport'; anchor: HTMLElement }
    | { type: 'closeExport' }
    | { type: 'openDensity'; anchor: HTMLElement }
    | { type: 'closeDensity' }
    | { type: 'openFilter'; anchor: HTMLElement }
    | { type: 'closeFilter' }
    | { type: 'setColumnSearch'; value: string };

  const reducer = (state: State, action: Action): State => {
    switch (action.type) {
      case 'openColumn':
        return { ...state, columnMenuAnchor: action.anchor };
      case 'closeColumn':
        return { ...state, columnMenuAnchor: null, columnSearch: '' };
      case 'openExport':
        return { ...state, exportMenuAnchor: action.anchor };
      case 'closeExport':
        return { ...state, exportMenuAnchor: null };
      case 'openDensity':
        return { ...state, densityMenuAnchor: action.anchor };
      case 'closeDensity':
        return { ...state, densityMenuAnchor: null };
      case 'openFilter':
        return { ...state, filterAnchorEl: action.anchor };
      case 'closeFilter':
        return { ...state, filterAnchorEl: null };
      case 'setColumnSearch':
        return { ...state, columnSearch: action.value };
      default:
        return state;
    }
  };

  const [state, dispatch] = useReducer(reducer, {
    columnMenuAnchor: null,
    exportMenuAnchor: null,
    densityMenuAnchor: null,
    filterAnchorEl: null,
    columnSearch: '',
  });

  const { columnMenuAnchor, exportMenuAnchor, densityMenuAnchor, filterAnchorEl, columnSearch } =
    state;

  const globalFilter = (table.getState().globalFilter as string) || '';
  const activeFiltersCount = table.getState().columnFilters.length;
  const hasActiveFilters = activeFiltersCount > 0;

  const id = useId();
  const filterPopoverId = filterAnchorEl ? `${id}-filters-popover` : undefined;
  const columnMenuId = columnMenuAnchor ? `${id}-column-visibility-menu` : undefined;
  const densityMenuId = densityMenuAnchor ? `${id}-density-menu` : undefined;
  const exportMenuId = exportMenuAnchor ? `${id}-export-menu` : undefined;

  const loadError = <span role="alert">{locale.errorMessage}</span>;

  const handleColumnMenuClose = () => {
    dispatch({ type: 'closeColumn' });
  };

  return (
    <Toolbar
      role="toolbar"
      aria-label={locale.toolbarTableControls}
      sx={{ gap: 0.5, flexWrap: 'wrap' }}
    >
      {/* Title Section */}
      {(title || subtitle) && (
        <Box sx={{ flexGrow: 1 }}>
          {title && <Typography variant="h6">{title}</Typography>}
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      )}
      {/* Search */}
      {showSearch && (
        <ExpandableSearch
          value={globalFilter}
          onChange={(value) => table.setGlobalFilter(value)}
          placeholder={searchPlaceholder ?? locale.toolbarSearchPlaceholder}
        />
      )}
      {/* Filters */}
      <IconButton
        id={`${id}-filters-button`}
        onClick={(e) => dispatch({ type: 'openFilter', anchor: e.currentTarget })}
        aria-label={
          hasActiveFilters
            ? locale.toolbarFiltersActive(activeFiltersCount)
            : locale.toolbarFiltersLabel
        }
        aria-pressed={hasActiveFilters}
        aria-haspopup="dialog"
        aria-expanded={Boolean(filterAnchorEl)}
        aria-controls={filterPopoverId}
        color={hasActiveFilters ? 'primary' : 'default'}
      >
        <FilterListIcon />
      </IconButton>
      <Popover
        id={filterPopoverId}
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        onClose={() => dispatch({ type: 'closeFilter' })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        aria-labelledby={`${id}-filters-button`}
        slotProps={{
          paper: {
            sx: { minWidth: 350 },
            role: 'dialog',
            'aria-label': locale.toolbarTableFilters,
          },
        }}
      >
        {filterAnchorEl && (
          <ErrorBoundary fallback={loadError}>
            <Suspense fallback={<span role="status">…</span>}>
              <FilterPanel table={table} onClose={() => dispatch({ type: 'closeFilter' })} />
            </Suspense>
          </ErrorBoundary>
        )}
      </Popover>
      {/* Column Visibility */}
      {showColumnVisibility && (
        <>
          <IconButton
            id={`${id}-column-visibility-button`}
            onClick={(e) => dispatch({ type: 'openColumn', anchor: e.currentTarget })}
            aria-label={locale.toolbarColumnVisibility}
            aria-haspopup="menu"
            aria-expanded={Boolean(columnMenuAnchor)}
            aria-controls={columnMenuId}
          >
            <ViewColumnIcon />
          </IconButton>
          <ColumnVisibilityMenu
            table={table}
            anchorEl={columnMenuAnchor}
            open={Boolean(columnMenuAnchor)}
            onClose={handleColumnMenuClose}
            columnSearch={columnSearch}
            setColumnSearch={(value) => dispatch({ type: 'setColumnSearch', value })}
            menuId={columnMenuId}
            labelledBy={`${id}-column-visibility-button`}
          />
        </>
      )}
      {/* View Switcher */}
      {enableListView && showViewSwitcher && (
        <ViewSwitcher view={view ?? 'grid'} onViewChange={onViewChange} />
      )}
      {/* Density */}
      {showDensity && onDensityChange && (
        <>
          <IconButton
            id={`${id}-density-button`}
            onClick={(e) => dispatch({ type: 'openDensity', anchor: e.currentTarget })}
            aria-label={locale.toolbarDensity}
            aria-haspopup="menu"
            aria-expanded={Boolean(densityMenuAnchor)}
            aria-controls={densityMenuId}
          >
            <ViewHeadlineIcon />
          </IconButton>
          <DensityMenu
            anchorEl={densityMenuAnchor}
            open={Boolean(densityMenuAnchor)}
            onClose={() => dispatch({ type: 'closeDensity' })}
            density={density}
            onDensityChange={onDensityChange}
            menuId={densityMenuId}
            labelledBy={`${id}-density-button`}
          />
        </>
      )}
      {/* Export */}
      {showExport && exportFormats.length > 0 && (
        <>
          <IconButton
            id={`${id}-export-button`}
            onClick={(e) =>
              dispatch(
                exportMenuAnchor
                  ? { type: 'closeExport' }
                  : { type: 'openExport', anchor: e.currentTarget },
              )
            }
            aria-label={locale.toolbarExport}
            aria-haspopup="menu"
            aria-expanded={Boolean(exportMenuAnchor)}
            aria-controls={exportMenuId}
          >
            <FileDownloadIcon />
          </IconButton>
          {exportMenuAnchor && (
            <ErrorBoundary fallback={loadError}>
              <Suspense fallback={<span role="status">…</span>}>
                <ExportMenu
                  anchorEl={exportMenuAnchor}
                  open
                  onClose={() => dispatch({ type: 'closeExport' })}
                  exportFormats={exportFormats}
                  table={table}
                  menuId={exportMenuId}
                  labelledBy={`${id}-export-button`}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </>
      )}
      {/* Custom Actions */}
      {customActions.map((action, idx) => {
        if (action.show === false) return null;

        return (
          <Button
            key={`${action.label}-${idx}`}
            onClick={() => action.onClick(table)}
            disabled={action.disabled}
            color={action.color}
            startIcon={action.icon}
            size="small"
          >
            {action.label}
          </Button>
        );
      })}
    </Toolbar>
  );
}
