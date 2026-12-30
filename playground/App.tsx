import { useMemo, useState } from 'react';
import Switch from '@mui/material/Switch';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { TanTable } from '../src/components/TanTable';
import { esES } from '../src/locales/esES';
import type { Density, TanTableProps } from '../src/types/core';
import {
  CustomEmptyState,
  CustomPagination,
  CustomToolbar,
  accentedData,
  columnGroupingModel,
  columns,
  filterColumns,
  largeData,
  sampleData,
  type User,
} from './demo';

type ScenarioId =
  | 'base'
  | 'prefs'
  | 'selection'
  | 'virtual'
  | 'grouping'
  | 'reorder'
  | 'pinning'
  | 'slots'
  | 'empty'
  | 'footer'
  | 'server'
  | 'locale'
  | 'loading';

interface Options {
  density: 'auto' | Density;
  sorting: boolean;
  filters: boolean;
  globalFilter: boolean;
  pagination: boolean;
  selection: boolean;
  cellSelection: boolean;
  virtualization: boolean;
  loading: boolean;
}

type SwitchKey = Exclude<keyof Options, 'density'>;

interface Scenario {
  id: ScenarioId;
  label: string;
  blurb: string;
  defaults: Options;
}

const baseOptions: Options = {
  density: 'auto',
  sorting: true,
  filters: true,
  globalFilter: false,
  pagination: true,
  selection: false,
  cellSelection: false,
  virtualization: false,
  loading: false,
};

const scenario = (
  id: ScenarioId,
  label: string,
  blurb: string,
  defaults: Partial<Options> = {},
): Scenario => ({ id, label, blurb, defaults: { ...baseOptions, ...defaults } });

const SCENARIOS: Scenario[] = [
  scenario('base', 'Tabla base', 'Ordena, filtra y pagina con la configuración mínima.'),
  scenario(
    'prefs',
    'Preferencias guardadas',
    'Filtros, orden y scroll sobreviven a recargar la página. Prueba «José» y un rango de ID.',
    { globalFilter: true, selection: true },
  ),
  scenario(
    'selection',
    'Selección y teclado',
    'Columnas fijas, celdas seleccionables y filas con Shift o Ctrl/Cmd.',
    { cellSelection: true, selection: true },
  ),
  scenario(
    'virtual',
    'Virtualización',
    'Mil filas, scroll virtual y cambio de página sin perder el control del scroll.',
    { virtualization: true, filters: true, globalFilter: true },
  ),
  scenario('grouping', 'Columnas agrupadas', 'Cabeceras de grupo con orden y estilo propios.', {
    pagination: false,
  }),
  scenario('reorder', 'Reordenar filas', 'Arrastra una fila por su asa para cambiar el orden.', {
    filters: false,
  }),
  scenario(
    'pinning',
    'Columnas fijas',
    'Pinning a izquierda y derecha con redimensionado y reordenado.',
    { filters: false },
  ),
  scenario(
    'slots',
    'Slots propios',
    'Toolbar y paginación reemplazadas por componentes del consumidor.',
    { selection: true, filters: false },
  ),
  scenario('empty', 'Estado vacío', 'Sin datos, con un estado vacío personalizado.', {
    sorting: false,
    filters: false,
    pagination: false,
  }),
  scenario('footer', 'Pie con totales', 'Fila de totales y conteo al final de la tabla.', {
    filters: false,
  }),
  scenario('server', 'Servidor simulado', 'Paginación y carga controladas por handlers remotos.', {
    filters: false,
  }),
  scenario('locale', 'Idioma español', 'Paquete esES completo en toolbar y paginación.'),
  scenario('loading', 'Cargando', 'Esqueleto de carga sobre la tabla.', {
    loading: true,
    filters: false,
  }),
];

const SWITCHES: { key: SwitchKey; label: string }[] = [
  { key: 'sorting', label: 'Orden' },
  { key: 'filters', label: 'Filtros' },
  { key: 'globalFilter', label: 'Búsqueda' },
  { key: 'pagination', label: 'Paginación' },
  { key: 'selection', label: 'Selección' },
  { key: 'cellSelection', label: 'Celdas' },
  { key: 'virtualization', label: 'Virtual' },
  { key: 'loading', label: 'Cargando' },
];

const mockServerRows: User[] = Array.from({ length: 100 }, (_, index) => {
  const base = sampleData[index % sampleData.length];
  return { ...base, id: index + 1, name: `${base.name} ${index + 1}` };
});

const mockServerHandlers: NonNullable<TanTableProps<User>['serverSideHandlers']> = {
  totalRowCount: mockServerRows.length,
  onFetchData: async (params) => ({
    data: mockServerRows.slice(
      params.pagination.pageIndex * params.pagination.pageSize,
      (params.pagination.pageIndex + 1) * params.pagination.pageSize,
    ),
    totalRowCount: mockServerRows.length,
  }),
};

function buildScenarioProps(
  id: ScenarioId,
  options: Options,
  setNotice: (message: string) => void,
): TanTableProps<User> {
  const common: Partial<TanTableProps<User>> = {
    density: options.density === 'auto' ? undefined : options.density,
    enableSorting: options.sorting,
    enableColumnFilters: options.filters,
    enableGlobalFilter: options.globalFilter,
    enablePagination: options.pagination,
    enableRowSelection: options.selection,
    enableCellSelection: options.cellSelection,
    enableVirtualization: options.virtualization,
    loading: options.loading,
    showToolbar: true,
  };

  switch (id) {
    case 'prefs':
      return {
        ...common,
        columns: filterColumns,
        data: accentedData,
        storageKey: 'playground-users',
        storageVersion: 1,
        toolbarConfig: {
          showSearch: options.globalFilter,
          showFilterChips: options.filters,
          searchPlaceholder: 'Buscar por nombre, correo o rol…',
        },
      };
    case 'selection':
      return {
        ...common,
        columns,
        data: sampleData,
        initialState: { columnPinning: { left: ['id'], right: ['status'] } },
      };
    case 'virtual':
      return {
        ...common,
        columns,
        data: largeData,
        height: 420,
        paginationConfig: { pageSizeOptions: [100, 200, 500, 1000] },
        initialState: { pagination: { pageIndex: 0, pageSize: 200 } },
      };
    case 'grouping':
      return { ...common, columns, data: sampleData, columnGroupingModel };
    case 'reorder':
      return {
        ...common,
        columns,
        data: sampleData,
        rowReordering: true,
        onRowOrderChange: (rows) =>
          setNotice(
            `Nuevo orden: ${rows
              .slice(0, 3)
              .map((row) => row.name)
              .join(' → ')}…`,
          ),
      };
    case 'pinning':
      return {
        ...common,
        columns,
        data: sampleData,
        enableColumnOrdering: true,
        enableColumnResizing: true,
        initialState: { columnPinning: { left: ['id'], right: ['status'] } },
      };
    case 'slots':
      return {
        ...common,
        columns,
        data: sampleData,
        slots: { toolbar: CustomToolbar, pagination: CustomPagination },
      };
    case 'empty':
      return {
        ...common,
        columns,
        data: [],
        slots: { emptyState: CustomEmptyState },
      };
    case 'footer':
      return {
        ...common,
        columns,
        data: sampleData,
        enableFooter: true,
        footerConfig: { showCount: true, numericOnly: true },
      };
    case 'server':
      return {
        ...common,
        columns,
        data: sampleData,
        serverSide: true,
        serverSideHandlers: mockServerHandlers,
        initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
      };
    case 'locale':
      return {
        ...common,
        columns,
        data: sampleData,
        localeText: esES,
        toolbarConfig: {
          showSearch: true,
          showExport: true,
          showDensity: true,
          showColumnVisibility: true,
        },
      };
    case 'loading':
      return { ...common, columns, data: sampleData };
    default:
      return {
        ...common,
        columns,
        data: sampleData,
        toolbarConfig: {
          showSearch: false,
          showFilterChips: options.filters,
        },
      };
  }
}

function buildTheme(mode: 'light' | 'dark') {
  const dark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: dark ? '#c6f26b' : '#1c4d3a',
        contrastText: dark ? '#10120f' : '#fffdf7',
      },
      secondary: { main: dark ? '#ffa36c' : '#bd5428' },
      background: {
        default: dark ? '#10120f' : '#f4f0e6',
        paper: dark ? '#191c18' : '#fffdf7',
      },
      text: {
        primary: dark ? '#f0f2e8' : '#20251f',
        secondary: dark ? '#a6ad9e' : '#677066',
      },
      divider: dark ? 'rgba(240, 242, 232, 0.14)' : 'rgba(32, 37, 31, 0.13)',
    },
    typography: {
      fontFamily: '"Aptos", "Segoe UI", sans-serif',
      h1: {
        fontFamily: '"Iowan Old Style", "Palatino Linotype", Georgia, serif',
        fontWeight: 600,
        letterSpacing: '-0.03em',
      },
      h2: {
        fontFamily: '"Iowan Old Style", "Palatino Linotype", Georgia, serif',
        fontWeight: 600,
        letterSpacing: '-0.02em',
      },
    },
    shape: { borderRadius: 14 },
    components: {
      MuiButton: {
        styleOverrides: { root: { textTransform: 'none', borderRadius: '10px' } },
      },
      MuiTableCell: {
        styleOverrides: { head: { fontWeight: 600 } },
      },
    },
  });
}

function App(): React.ReactElement {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [scenarioId, setScenarioId] = useState<ScenarioId>('base');
  const [options, setOptions] = useState<Options>(() => SCENARIOS[0].defaults);
  const [notice, setNotice] = useState('');
  const [resetToken, setResetToken] = useState(0);
  const activeScenario = SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0];
  const theme = useMemo(() => buildTheme(mode), [mode]);

  const chooseScenario = (next: Scenario) => {
    setScenarioId(next.id);
    setOptions(next.defaults);
    setNotice('');
  };

  const update = (patch: Partial<Options>) => setOptions((previous) => ({ ...previous, ...patch }));

  const resetOptions = () => {
    setOptions(activeScenario.defaults);
    setNotice('');
  };

  const clearPreferences = () => {
    localStorage.removeItem('mui-tantable:playground-users');
    setResetToken((value) => value + 1);
    setNotice('Preferencias locales borradas. La tabla vuelve a empezar.');
  };

  const tableProps = buildScenarioProps(scenarioId, options, setNotice);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="playground" data-theme={mode}>
        <header className="masthead">
          <div className="brand-lockup">
            <div className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div>
              <p className="eyebrow">mui-tantable · caja de juegos</p>
              <h1>La mesa de pruebas</h1>
              <p className="lede">
                Un laboratorio para tocar la tabla en vivo: datos, estados, slots y bordes raros.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setMode((current) => (current === 'light' ? 'dark' : 'light'))}
            aria-label={mode === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'}
          >
            <span aria-hidden="true">{mode === 'light' ? '◐' : '◑'}</span>
            {mode === 'light' ? 'Tema oscuro' : 'Tema claro'}
          </button>
        </header>

        <main className="shell">
          <aside className="rail" aria-label="Escenarios">
            <div className="rail-heading">
              <span>Escenarios</span>
              <span className="rail-count">{SCENARIOS.length}</span>
            </div>
            <nav className="scenario-list">
              {SCENARIOS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`scenario-button ${item.id === scenarioId ? 'is-active' : ''}`}
                  aria-current={item.id === scenarioId ? 'page' : undefined}
                  onClick={() => chooseScenario(item)}
                >
                  <span className="scenario-index">{String(index + 1).padStart(2, '0')}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <div className="rail-note">
              <span className="rail-note-dot" />
              <p>
                Los cambios de esta caja no salen del repo. Usa los controles para probar cada prop.
              </p>
            </div>
          </aside>

          <section className="workspace" aria-live="polite">
            <div className="scenario-heading">
              <div>
                <p className="eyebrow">Escenario en foco</p>
                <h2>{activeScenario.label}</h2>
                <p className="scenario-blurb">{activeScenario.blurb}</p>
              </div>
              <div className="heading-actions">
                {scenarioId === 'prefs' && (
                  <button type="button" className="text-button accent" onClick={clearPreferences}>
                    Borrar preferencias
                  </button>
                )}
                <button type="button" className="text-button" onClick={resetOptions}>
                  Restablecer opciones
                </button>
              </div>
            </div>

            {notice && (
              <div className="notice" role="status">
                {notice}
              </div>
            )}

            <div className="control-deck">
              <label className="density-field" htmlFor="density-select">
                <span>Densidad</span>
                <span className="select-wrap">
                  <select
                    id="density-select"
                    value={options.density}
                    onChange={(event) =>
                      update({ density: event.target.value as Options['density'] })
                    }
                  >
                    <option value="auto">Auto / persistida</option>
                    <option value="compact">Compacta</option>
                    <option value="standard">Estándar</option>
                    <option value="comfortable">Cómoda</option>
                  </select>
                </span>
              </label>
              <div className="switch-grid">
                {SWITCHES.map((item) => (
                  <label key={item.key} htmlFor={`toggle-${item.key}`} className="switch-field">
                    <Switch
                      id={`toggle-${item.key}`}
                      name={item.key}
                      size="small"
                      checked={options[item.key]}
                      onChange={(event) => update({ [item.key]: event.target.checked })}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="table-stage">
              <div className="stage-label">
                <span className="stage-dot" />
                <span>
                  {activeScenario.id === 'prefs' ? 'storageKey: playground-users' : 'En vivo'}
                </span>
                <span className="stage-hint">
                  {scenarioId === 'virtual' && 'Desplázate y cambia de página'}
                  {scenarioId === 'selection' &&
                    'Flechas: mover celda · Shift/Ctrl/Cmd + click: filas'}
                  {scenarioId === 'prefs' &&
                    'Recarga la página para ver las preferencias guardadas'}
                  {scenarioId === 'pinning' &&
                    'Arrastra cabeceras o el borde para ordenar y redimensionar'}
                </span>
              </div>
              <TanTable key={`${scenarioId}:${resetToken}`} {...tableProps} />
            </div>
          </section>
        </main>
        <footer className="playground-footer">
          <span>mui-tantable</span>
          <span>Laboratorio local · Vite + React + MUI</span>
        </footer>
      </div>
    </ThemeProvider>
  );
}

export default App;
