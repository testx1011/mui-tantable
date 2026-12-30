import type { TanTableLocaleText } from '../types/localeText';

export const esES: TanTableLocaleText = {
  // -- Tabla general --
  noRowsLabel: 'No hay datos disponibles',
  errorMessage: 'Ha ocurrido un error',
  tableAriaLabel: 'Tabla de datos',

  // -- Paginación --
  paginationRowsPerPage: 'Filas por página:',
  paginationNoRows: 'Sin filas',
  paginationDisplayedRows: ({ from, to, count }) => `${from}-${to} de ${count}`,
  paginationAriaLabel: 'Navegación de paginación',

  // -- Menú de columna --
  columnMenuSortAsc: 'Ordenar ascendente',
  columnMenuSortDesc: 'Ordenar descendente',
  columnMenuClearSort: 'Quitar orden',
  columnMenuPinLeft: 'Fijar a la izquierda',
  columnMenuPinRight: 'Fijar a la derecha',
  columnMenuUnpin: 'Desfijar',
  columnMenuHide: 'Ocultar columna',

  // -- Operadores de filtro (compartidos) --
  filterOperatorContains: 'Contiene',
  filterOperatorEquals: 'Es igual a',
  filterOperatorStartsWith: 'Empieza con',
  filterOperatorEndsWith: 'Termina con',
  filterOperatorEmpty: 'Está vacío',
  filterOperatorNotEmpty: 'No está vacío',

  // -- Operadores de filtro (numérico) --
  filterOperatorNotEqual: 'No es igual a',
  filterOperatorGreaterThan: 'Mayor que',
  filterOperatorGreaterOrEqual: 'Mayor o igual que',
  filterOperatorLessThan: 'Menor que',
  filterOperatorLessOrEqual: 'Menor o igual que',
  filterOperatorBetween: 'Entre',

  // -- Operadores de filtro (fecha) --
  filterOperatorAfter: 'Después de',
  filterOperatorAfterOrEqual: 'Después de o igual a',
  filterOperatorBefore: 'Antes de',
  filterOperatorBeforeOrEqual: 'Antes de o igual a',

  // -- Placeholders de filtro --
  filterPlaceholderMin: 'Mín',
  filterPlaceholderMax: 'Máx',
  filterPlaceholderValue: 'Valor',
  filterPlaceholderStart: 'Inicio',
  filterPlaceholderEnd: 'Fin',

  // -- Filtro select --
  filterSelectPlaceholder: 'Seleccionar...',
  filterSelectAll: 'Todos',

  // -- Panel de filtros --
  filterPanelTitle: 'Filtros',
  filterPanelNoActive: 'Sin filtros activos.',
  filterPanelColumnLabel: 'Columna',
  filterPanelAddFilter: 'Agregar filtro',
  filterPanelApply: 'Aplicar',
  filterPanelAll: 'Cumplir todos los filtros',
  filterPanelAny: 'Cumplir al menos un filtro',
  filterPanelRangeError: 'Introduce ambos límites en orden ascendente.',

  // -- Barra de herramientas --
  toolbarSearchPlaceholder: 'Buscar...',
  toolbarSearchTooltip: 'Buscar',
  toolbarClearSearch: 'Limpiar búsqueda',
  toolbarFiltersLabel: 'Filtros',
  toolbarFiltersActive: (count) => `Filtros (${count} activos)`,
  toolbarColumnVisibility: 'Visibilidad de columnas',
  toolbarDensity: 'Densidad de tabla',
  toolbarExport: 'Exportar tabla',
  toolbarTableControls: 'Controles de tabla',
  toolbarTableFilters: 'Filtros de tabla',

  // -- Menú de exportación --
  exportCSV: 'Exportar como CSV',
  exportExcel: 'Exportar como Excel',
  exportJSON: 'Exportar como JSON',
  exportPDF: 'Exportar como PDF',
  exportPrint: 'Imprimir',

  // -- Menú de densidad --
  densityCompact: 'Compacta',
  densityStandard: 'Estándar',
  densityComfortable: 'Cómoda',

  // -- Menú de visibilidad de columnas --
  columnVisibilitySearch: 'Buscar columnas...',
  columnVisibilitySearchAriaLabel: 'Buscar columnas',
  columnVisibilityAll: 'Todas',
  columnVisibilitySelectAll: 'Seleccionar todas las columnas',
  columnVisibilityReset: 'Restablecer',
  columnVisibilityResetAriaLabel: 'Restablecer visibilidad de columnas',

  // -- Cambiador de vista --
  viewGrid: 'vista de cuadrícula',
  viewList: 'vista de lista',

  // -- Celda de acciones --
  actionSave: 'Guardar',
  actionSaveChanges: 'Guardar cambios',
  actionCancel: 'Cancelar',
  actionCancelChanges: 'Cancelar cambios',
  actionOpenMenu: 'Abrir menú de acciones',
  actionRowActions: 'Acciones de fila',

  // -- Celda de texto --
  cellCopyValue: 'Copiar valor de celda',
};
