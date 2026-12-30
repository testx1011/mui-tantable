/**
 * All translatable strings used by TanTable components.
 *
 * Every value is a plain `string` except for dynamic entries that require
 * runtime parameters — those are typed as functions returning `string`.
 */
export interface TanTableLocaleText {
  // -- Table general --
  /** Label shown when the table has no rows */
  noRowsLabel: string;
  /** Fallback message shown when an Error object is provided */
  errorMessage: string;
  /** aria-label for the table region wrapper */
  tableAriaLabel: string;

  // -- Pagination --
  paginationRowsPerPage: string;
  paginationNoRows: string;
  /** e.g. "1-10 of 100" */
  paginationDisplayedRows: (params: { from: number; to: number; count: number }) => string;
  paginationAriaLabel: string;

  // -- Column header menu --
  columnMenuSortAsc: string;
  columnMenuSortDesc: string;
  columnMenuClearSort: string;
  columnMenuPinLeft: string;
  columnMenuPinRight: string;
  columnMenuUnpin: string;
  columnMenuHide: string;

  // -- Filter operators (shared) --
  filterOperatorContains: string;
  filterOperatorEquals: string;
  filterOperatorStartsWith: string;
  filterOperatorEndsWith: string;
  filterOperatorEmpty: string;
  filterOperatorNotEmpty: string;

  // -- Filter operators (number) --
  filterOperatorNotEqual: string;
  filterOperatorGreaterThan: string;
  filterOperatorGreaterOrEqual: string;
  filterOperatorLessThan: string;
  filterOperatorLessOrEqual: string;
  filterOperatorBetween: string;

  // -- Filter operators (date) --
  filterOperatorAfter: string;
  filterOperatorAfterOrEqual: string;
  filterOperatorBefore: string;
  filterOperatorBeforeOrEqual: string;

  // -- Filter placeholders --
  filterPlaceholderMin: string;
  filterPlaceholderMax: string;
  filterPlaceholderValue: string;
  filterPlaceholderStart: string;
  filterPlaceholderEnd: string;

  // -- Filter select --
  filterSelectPlaceholder: string;
  filterSelectAll: string;

  // -- Filter panel --
  filterPanelTitle: string;
  filterPanelNoActive: string;
  filterPanelColumnLabel: string;
  filterPanelAddFilter: string;
  filterPanelApply: string;
  filterPanelAll: string;
  filterPanelAny: string;
  filterPanelRangeError: string;

  // -- Toolbar --
  toolbarSearchPlaceholder: string;
  toolbarSearchTooltip: string;
  toolbarClearSearch: string;
  toolbarFiltersLabel: string;
  toolbarFiltersActive: (count: number) => string;
  toolbarColumnVisibility: string;
  toolbarDensity: string;
  toolbarExport: string;
  toolbarTableControls: string;
  toolbarTableFilters: string;

  // -- Export menu --
  exportCSV: string;
  exportExcel: string;
  exportJSON: string;
  exportPDF: string;
  exportPrint: string;

  // -- Density menu --
  densityCompact: string;
  densityStandard: string;
  densityComfortable: string;

  // -- Column visibility menu --
  columnVisibilitySearch: string;
  columnVisibilitySearchAriaLabel: string;
  columnVisibilityAll: string;
  columnVisibilitySelectAll: string;
  columnVisibilityReset: string;
  columnVisibilityResetAriaLabel: string;

  // -- View switcher --
  viewGrid: string;
  viewList: string;

  // -- Action cell --
  actionSave: string;
  actionSaveChanges: string;
  actionCancel: string;
  actionCancelChanges: string;
  actionOpenMenu: string;
  actionRowActions: string;

  // -- Text cell --
  cellCopyValue: string;
}

export type TanTableTranslationKeys = keyof TanTableLocaleText;
