import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { TanTable } from '../components/TanTable';
import { waitForReact } from './waitForReact';
import type { TanTableColumnDef } from '../types/columns';
import type {
  TanTableEmptyStateSlotProps,
  TanTablePaginationSlotProps,
  TanTableToolbarSlotProps,
} from '../types/core';

interface Person {
  id: number;
  name: string;
  email: string;
  role: string;
  status: boolean;
}

const columns: TanTableColumnDef<Person>[] = [
  { accessorKey: 'id', header: 'ID', size: 64 },
  { accessorKey: 'name', header: 'Nombre', cellType: 'text' },
  { accessorKey: 'email', header: 'Correo', cellType: 'email' },
  { accessorKey: 'role', header: 'Rol', cellType: 'text' },
  { accessorKey: 'status', header: 'Activo', cellType: 'boolean' },
];

const filterColumns: TanTableColumnDef<Person>[] = [
  { ...columns[0], filterType: 'number' },
  ...columns.slice(1),
];

const data: Person[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: true },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: true },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: false },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'Manager', status: true },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'User', status: true },
  { id: 6, name: 'David Lee', email: 'david@example.com', role: 'Admin', status: false },
  { id: 7, name: 'Eva Martinez', email: 'eva@example.com', role: 'User', status: true },
  { id: 8, name: 'Frank Garcia', email: 'frank@example.com', role: 'Manager', status: true },
];

const largeData: Person[] = [
  ...data,
  ...Array.from({ length: 992 }, (_, index) => {
    const id = index + 9;
    return {
      id,
      name: `Usuario ${id}`,
      email: `usuario${id}@example.com`,
      role: 'User',
      status: index % 2 === 0,
    };
  }),
];

const theme = createTheme();

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  container.remove();
  document.body.querySelectorAll('[role="presentation"]').forEach((el) => el.remove());
});

async function render(element: ReactElement) {
  await act(async () => {
    root.render(<ThemeProvider theme={theme}>{element}</ThemeProvider>);
  });
  return container;
}

async function click(element: Element | null) {
  if (!element) throw new Error('Element not found');
  await act(async () => {
    (element as HTMLElement).click();
  });
}

async function shiftClick(element: Element | null) {
  if (!element) throw new Error('Element not found');
  await act(async () => {
    element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true }),
    );
  });
}

async function setInput(element: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  await act(async () => {
    setter?.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function bodyRows() {
  return [...container.querySelectorAll<HTMLTableRowElement>('tbody tr.MuiTableRow-root')];
}

function firstRowText(columnId: string) {
  return (
    container.querySelector(`tbody tr.MuiTableRow-root td[data-col-id="${columnId}"]`)
      ?.textContent ?? ''
  );
}

function header(columnLabel: string) {
  return [...container.querySelectorAll<HTMLTableHeaderCellElement>('thead th')].find((th) =>
    th.textContent?.includes(columnLabel),
  );
}

it('sorts rows when clicking a column header', async () => {
  await render(<TanTable data={data} columns={columns} />);

  const sortLabel = header('Correo')?.querySelector('.MuiTableSortLabel-root');
  await click(sortLabel ?? null);

  await waitForReact(() => {
    expect(firstRowText('email')).toContain('alice@example.com');
    expect(header('Correo')?.getAttribute('aria-sort')).toBe('ascending');
  });
});

it('supports shift range selection and select-all', async () => {
  await render(
    <TanTable
      data={data}
      columns={columns}
      enableRowSelection
      enableMultiRowSelection
      showPagination={false}
    />,
  );

  const boxes = () => [
    ...container.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]'),
  ];
  expect(boxes()[0].getAttribute('aria-label')).toBe('Select row 1');
  await click(boxes()[0]);
  expect(boxes()[0].checked).toBe(true);

  await shiftClick(boxes()[3]);
  await waitForReact(() => {
    expect(boxes().filter((box) => box.checked)).toHaveLength(4);
  });

  const selectAll = container.querySelector<HTMLInputElement>('thead input[type="checkbox"]');
  expect(selectAll?.getAttribute('aria-label')).toBe('Select all rows');
  await click(selectAll);
  await waitForReact(() => {
    expect(boxes().every((box) => box.checked)).toBe(true);
  });
});

it('repaints pinned cell selection tint without losing sticky background', async () => {
  await render(
    <TanTable
      data={data}
      columns={columns}
      enableRowSelection
      enableMultiRowSelection
      enableColumnPinning
      initialState={{ columnPinning: { left: ['id'], right: ['status'] } }}
      showPagination={false}
    />,
  );

  const idCells = () => [
    ...container.querySelectorAll<HTMLTableCellElement>('tbody td[data-col-id="id"]'),
  ];
  const unselectedTint = getComputedStyle(idCells()[1]).backgroundImage;

  await click(container.querySelector('tbody input[type="checkbox"]'));

  await waitForReact(() => {
    const selectedTint = getComputedStyle(idCells()[0]).backgroundImage;
    expect(selectedTint).not.toBe(unselectedTint);
  });
  const style = getComputedStyle(idCells()[0]);
  expect(style.position).toBe('sticky');
  expect(style.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
});

it('highlights a selected pinned cell and keeps sticky positioning', async () => {
  await render(
    <TanTable
      data={data}
      columns={columns}
      enableCellSelection
      enableColumnPinning
      initialState={{ columnPinning: { left: ['id'], right: ['status'] } }}
      showPagination={false}
    />,
  );

  const cell = container.querySelector<HTMLTableCellElement>(
    'tbody tr:first-child td[data-col-id="id"]',
  );
  await click(cell);

  await waitForReact(() => {
    const style = getComputedStyle(cell as HTMLElement);
    expect(style.boxShadow).not.toBe('none');
    expect(style.position).toBe('sticky');
  });
});

it('allows cell selection and row reordering together', async () => {
  await render(
    <TanTable
      data={data}
      columns={columns}
      enableCellSelection
      rowReordering
      showPagination={false}
    />,
  );

  expect(container.querySelector('tbody tr:first-child td[draggable="true"]')).not.toBeNull();

  const cell = container.querySelector<HTMLTableCellElement>(
    'tbody tr:first-child td[data-col-id="name"]',
  );
  await click(cell);
  await waitForReact(() => {
    expect(getComputedStyle(cell as HTMLElement).boxShadow).not.toBe('none');
  });
});

it('keeps column reorder and resize handles available on pinned columns', async () => {
  await render(
    <TanTable
      data={data}
      columns={columns}
      enableColumnOrdering
      enableColumnResizing
      enableColumnPinning
      initialState={{ columnPinning: { left: ['id'], right: ['status'] } }}
      showPagination={false}
    />,
  );

  const nameHeader = header('Nombre');
  expect(nameHeader?.querySelector('[draggable="true"]')).not.toBeNull();
  expect(nameHeader?.querySelector('[data-column-resize-handle="true"]')).not.toBeNull();
});

const CustomToolbar = ({ table }: TanTableToolbarSlotProps<Person>) => (
  <Typography>Toolbar personalizada ({table.getRowModel().rows.length})</Typography>
);

const CustomPagination = ({ table }: TanTablePaginationSlotProps<Person>) => (
  <Typography>
    Página {table.getState().pagination.pageIndex + 1} / {Math.max(table.getPageCount(), 1)}
  </Typography>
);

const CustomEmptyState = ({ colSpan }: TanTableEmptyStateSlotProps<Person>) => (
  <TableRow>
    <TableCell colSpan={colSpan}>Estado vacío personalizado</TableCell>
  </TableRow>
);

it('renders custom toolbar, pagination and empty-state slots', async () => {
  const slots = {
    toolbar: CustomToolbar,
    pagination: CustomPagination,
    emptyState: CustomEmptyState,
  };
  await render(<TanTable data={data} columns={columns} slots={slots} />);
  expect(container.textContent).toContain('Toolbar personalizada');
  expect(container.textContent).toContain('Página 1 / 1');

  await act(async () => {
    root.render(
      <ThemeProvider theme={theme}>
        <TanTable data={[]} columns={columns} slots={slots} />
      </ThemeProvider>,
    );
  });
  expect(container.textContent).toContain('Estado vacío personalizado');
});

it('renders grouped headers and keeps row data', async () => {
  await render(
    <TanTable
      data={data}
      columns={columns}
      columnGroupingModel={[
        { groupId: 'personal', headerName: 'Datos personales', children: ['name', 'email'] },
        { groupId: 'work', headerName: 'Trabajo', children: ['role', 'status'] },
      ]}
    />,
  );

  expect(container.textContent).toContain('Datos personales');
  expect(container.textContent).toContain('Trabajo');
  expect(bodyRows()).toHaveLength(8);
  expect(firstRowText('name')).toBe('John Doe');
});

it('switches virtualization on and off as the row count crosses the threshold', async () => {
  const grid = (rows: Person[]) => (
    <TanTable
      data={rows}
      columns={columns}
      enablePagination={false}
      virtualizationThreshold={50}
      height={300}
    />
  );
  await render(grid(data));
  expect(bodyRows()).toHaveLength(data.length);
  await render(grid(largeData));
  await waitForReact(() => {
    expect(firstRowText('name')).toBe('John Doe');
    expect(bodyRows().length).toBeLessThan(50);
  });
  await render(grid(data));
  expect(bodyRows()).toHaveLength(data.length);
  expect(container.textContent).toContain('Frank Garcia');
});

it('moves keyboard focus across cells with quoted row IDs', async () => {
  await render(
    <TanTable
      data={data}
      columns={columns}
      getRowId={(row) => `user"${row.id}`}
      enableCellSelection
    />,
  );
  container.querySelector<HTMLElement>('[role="region"]')!.focus();
  for (const id of ['id', 'name']) {
    await act(async () => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
    });
    await waitForReact(() => {
      expect(document.activeElement?.getAttribute('data-col-id')).toBe(id);
      expect(document.activeElement?.getAttribute('data-row-id')).toBe('user"1');
    });
  }
});

it('does not start an edit for locked or computed cells', async () => {
  const onEvent = vi.fn();
  await render(
    <TanTable
      data={data}
      columns={[
        { accessorKey: 'id', header: 'ID', editable: false },
        { accessorKey: 'name', header: 'Name', editable: (row) => row.original.id !== 1 },
        { id: 'upper', header: 'Upper', accessorFn: (row) => row.name.toUpperCase() },
      ]}
      enableEditing
      onEvent={onEvent}
    />,
  );
  const cells = container.querySelectorAll('tbody tr:first-child td[data-col-id]');
  expect(cells).toHaveLength(3);
  for (const cell of cells) {
    await act(async () => {
      cell.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    });
  }
  expect(onEvent).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'cellEditStart' }));
  expect(container.querySelector('tbody input')).toBeNull();
});

it('loads the editor on double click and saves the changed cell', async () => {
  const save = vi.fn();
  await render(
    <TanTable
      data={data}
      columns={columns}
      enableEditing
      editMode="cell"
      onEditingRowSave={save}
    />,
  );
  const cell = container.querySelector('tbody td[data-col-id="name"]')!;
  await act(async () => {
    cell.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  });
  const input = await waitForReact(() => {
    const editor = cell.querySelector('input');
    expect(editor?.value).toBe('John Doe');
    return editor!;
  });
  await act(async () => input.focus());
  await setInput(input, 'John Smith');
  expect(document.activeElement).toBe(input);
  expect(input.value).toBe('John Smith');
  await act(async () => {
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  });
  expect(save).toHaveBeenCalledWith({ ...data[0], name: 'John Smith' });
});

it('exports CSV through the deferred toolbar menu', async () => {
  await render(<TanTable data={data} columns={columns} showToolbar />);
  await waitForReact(() =>
    expect(container.querySelector('[aria-label="Export table"]')).toBeTruthy(),
  );
  await click(container.querySelector('[aria-label="Export table"]'));
  const csv = await waitForReact(() => {
    const item = [...document.querySelectorAll('[role="menuitem"]')].find(
      (el) => el.textContent === 'Export as CSV',
    );
    expect(item).toBeTruthy();
    return item!;
  });
  const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  try {
    await click(csv);
    expect(download).toHaveBeenCalledTimes(1);
  } finally {
    download.mockRestore();
  }
});

it('resets scroll and renders the new page after pagination in a virtualized table', async () => {
  await render(
    <TanTable
      data={largeData}
      columns={columns}
      enableVirtualization
      height={400}
      initialState={{ pagination: { pageIndex: 0, pageSize: 200 } }}
      paginationConfig={{ pageSizeOptions: [200, 500, 1000] }}
    />,
  );

  const scrollContainer = container.querySelector<HTMLElement>('.MuiTableContainer-root');
  if (!scrollContainer) throw new Error('Table container not found');

  await waitForReact(() => {
    expect(bodyRows().length).toBeGreaterThan(0);
    expect(scrollContainer.scrollHeight).toBeGreaterThan(400);
  });

  await act(async () => {
    scrollContainer.scrollTop = 400;
    scrollContainer.dispatchEvent(new Event('scroll'));
  });
  expect(scrollContainer.scrollTop).toBeGreaterThan(0);

  const pageTwo = [...container.querySelectorAll<HTMLButtonElement>('button')].find(
    (button) => button.textContent?.trim() === '2',
  );
  await click(pageTwo ?? null);

  await waitForReact(() => {
    expect(scrollContainer.scrollTop).toBe(0);
    expect(container.textContent).toContain('Usuario 201');
  });
});

it('gives each table its own toolbar controls', async () => {
  await render(
    <>
      <TanTable data={data} columns={filterColumns} enableColumnFilters />
      <TanTable data={data} columns={filterColumns} enableColumnFilters />
    </>,
  );
  await waitForReact(() => {
    const buttons = container.querySelectorAll('button[aria-haspopup="dialog"]');
    expect(buttons).toHaveLength(2);
    expect(buttons[0].id).toBeTruthy();
    expect(buttons[1].id).not.toBe(buttons[0].id);
  });
});

it('opens the filter panel with invalid range state, validates, applies and closes', async () => {
  await render(
    <TanTable
      data={data}
      columns={filterColumns}
      enableColumnFilters
      showPagination={false}
      initialState={{
        columnFilters: [{ id: 'id', value: { operator: 'between', value: 8, value2: 2 } }],
      }}
    />,
  );

  await click(container.querySelector('button[aria-haspopup="dialog"]'));

  let dialog: HTMLElement | null = null;
  await waitForReact(() => {
    dialog = document.body.querySelector<HTMLElement>(
      '[role="dialog"][aria-label="Table Filters"]',
    );
    expect(dialog?.querySelector('[role="alert"]')).toBeTruthy();
  });
  const panel = dialog as unknown as HTMLElement;
  expect(panel.querySelector('[role="alert"]')?.textContent).toBe(
    'Enter both limits in ascending order.',
  );

  const applyButton = [...panel.querySelectorAll<HTMLButtonElement>('button')].find(
    (button) => button.textContent?.trim() === 'Apply',
  );
  expect(applyButton?.disabled).toBe(true);

  const numberInputs = [...panel.querySelectorAll<HTMLInputElement>('input[type="number"]')];
  expect(numberInputs).toHaveLength(2);
  await setInput(numberInputs[0], '1');
  await setInput(numberInputs[1], '5');

  await waitForReact(() => {
    expect(panel.querySelector('[role="alert"]')).toBeNull();
    expect(applyButton?.disabled).toBe(false);
  });

  await click(applyButton ?? null);

  await waitForReact(() => {
    expect(document.body.querySelector('[role="dialog"][aria-label="Table Filters"]')).toBeNull();
    expect(bodyRows()).toHaveLength(5);
  });
});

it('persists and restores sorting preferences across mounts', async () => {
  const storageKey = `interaction-prefs-${Date.now()}`;
  try {
    await render(
      <TanTable data={data} columns={columns} storageKey={storageKey} storageVersion={1} />,
    );

    await click(header('Correo')?.querySelector('.MuiTableSortLabel-root') ?? null);
    await waitForReact(() => {
      expect(firstRowText('email')).toContain('alice@example.com');
      const saved = localStorage.getItem(`mui-tantable:${storageKey}`);
      expect(saved).toContain('"email"');
    });

    await act(async () => {
      root.render(null);
    });
    await render(
      <TanTable data={data} columns={columns} storageKey={storageKey} storageVersion={1} />,
    );

    await waitForReact(() => {
      expect(firstRowText('email')).toContain('alice@example.com');
    });
  } finally {
    localStorage.removeItem(`mui-tantable:${storageKey}`);
  }
});
