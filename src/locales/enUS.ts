import type { TanTableLocaleText } from '../types/localeText';

export const TANTABLE_DEFAULT_LOCALE_TEXT: TanTableLocaleText = {
  // -- Table general --
  noRowsLabel: 'No data available',
  errorMessage: 'An error occurred',
  tableAriaLabel: 'Data table',

  // -- Pagination --
  paginationRowsPerPage: 'Rows per page:',
  paginationNoRows: 'No rows',
  paginationDisplayedRows: ({ from, to, count }) => `${from}-${to} of ${count}`,
  paginationAriaLabel: 'Pagination navigation',

  // -- Column header menu --
  columnMenuSortAsc: 'Sort Ascending',
  columnMenuSortDesc: 'Sort Descending',
  columnMenuClearSort: 'Clear Sort',
  columnMenuPinLeft: 'Pin to Left',
  columnMenuPinRight: 'Pin to Right',
  columnMenuUnpin: 'Unpin',
  columnMenuHide: 'Hide Column',

  // -- Filter operators (shared) --
  filterOperatorContains: 'Contains',
  filterOperatorEquals: 'Equals',
  filterOperatorStartsWith: 'Starts with',
  filterOperatorEndsWith: 'Ends with',
  filterOperatorEmpty: 'Empty',
  filterOperatorNotEmpty: 'Not empty',

  // -- Filter operators (number) --
  filterOperatorNotEqual: 'Not equal',
  filterOperatorGreaterThan: 'Greater than',
  filterOperatorGreaterOrEqual: 'Greater or equal',
  filterOperatorLessThan: 'Less than',
  filterOperatorLessOrEqual: 'Less or equal',
  filterOperatorBetween: 'Between',

  // -- Filter operators (date) --
  filterOperatorAfter: 'After',
  filterOperatorAfterOrEqual: 'After or equal',
  filterOperatorBefore: 'Before',
  filterOperatorBeforeOrEqual: 'Before or equal',

  // -- Filter placeholders --
  filterPlaceholderMin: 'Min',
  filterPlaceholderMax: 'Max',
  filterPlaceholderValue: 'Value',
  filterPlaceholderStart: 'Start',
  filterPlaceholderEnd: 'End',

  // -- Filter select --
  filterSelectPlaceholder: 'Select...',
  filterSelectAll: 'All',

  // -- Filter panel --
  filterPanelTitle: 'Filters',
  filterPanelNoActive: 'No active filters.',
  filterPanelColumnLabel: 'Column',
  filterPanelAddFilter: 'Add filter',
  filterPanelApply: 'Apply',
  filterPanelAll: 'Match all filters',
  filterPanelAny: 'Match any filter',
  filterPanelRangeError: 'Enter both limits in ascending order.',

  // -- Toolbar --
  toolbarSearchPlaceholder: 'Search...',
  toolbarSearchTooltip: 'Search',
  toolbarClearSearch: 'Clear search',
  toolbarFiltersLabel: 'Filters',
  toolbarFiltersActive: (count) => `Filters (${count} active)`,
  toolbarColumnVisibility: 'Column Visibility',
  toolbarDensity: 'Table Density',
  toolbarExport: 'Export table',
  toolbarTableControls: 'Table controls',
  toolbarTableFilters: 'Table Filters',

  // -- Export menu --
  exportCSV: 'Export as CSV',
  exportExcel: 'Export as Excel',
  exportJSON: 'Export as JSON',
  exportPDF: 'Export as PDF',
  exportPrint: 'Print',

  // -- Density menu --
  densityCompact: 'Compact',
  densityStandard: 'Standard',
  densityComfortable: 'Comfortable',

  // -- Column visibility menu --
  columnVisibilitySearch: 'Search columns...',
  columnVisibilitySearchAriaLabel: 'Search columns',
  columnVisibilityAll: 'All',
  columnVisibilitySelectAll: 'Select all columns',
  columnVisibilityReset: 'Reset',
  columnVisibilityResetAriaLabel: 'Reset column visibility',

  // -- View switcher --
  viewGrid: 'grid view',
  viewList: 'list view',

  // -- Action cell --
  actionSave: 'Save',
  actionSaveChanges: 'Save changes',
  actionCancel: 'Cancel',
  actionCancelChanges: 'Cancel changes',
  actionOpenMenu: 'Open actions menu',
  actionRowActions: 'Row actions',

  // -- Text cell --
  cellCopyValue: 'Copy cell value',
};

export const enUS = TANTABLE_DEFAULT_LOCALE_TEXT;
