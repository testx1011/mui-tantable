import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, type MutableRefObject, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { TanTable } from '../components/TanTable';
import { waitForReact } from './waitForReact';
import type { TanTableApiRef } from '../types/core';
import type { TanTableColumnDef } from '../types/columns';
import type { ServerSideParams, ServerSideResponse } from '../types/toolbar';

interface Person {
  id: number;
  name: string;
}

const columns: TanTableColumnDef<Person>[] = [
  { accessorKey: 'id', header: 'ID', size: 64 },
  { accessorKey: 'name', header: 'Nombre', cellType: 'text' },
];

const allRows: Person[] = Array.from({ length: 100 }, (_, index) => ({
  id: index + 1,
  name: `Persona ${index + 1}`,
}));

function pageSlice(params: ServerSideParams): ServerSideResponse<Person> {
  const start = params.pagination.pageIndex * params.pagination.pageSize;
  return {
    data: allRows.slice(start, start + params.pagination.pageSize),
    totalRowCount: allRows.length,
  };
}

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

async function clickPage(page: number) {
  const button = await waitForReact(() => {
    const element = pageButton(page);
    if (!element || element.disabled) throw new Error(`Page ${page} is not available`);
    return element;
  });
  await act(async () => {
    button.click();
  });
}

function firstRowText(columnId: string) {
  return (
    container.querySelector(`tbody tr.MuiTableRow-root td[data-col-id="${columnId}"]`)
      ?.textContent ?? ''
  );
}

function pageButton(page: number) {
  return [...container.querySelectorAll<HTMLButtonElement>('.MuiPagination-ul button')].find(
    (button) => button.textContent === String(page),
  );
}

it('fetches on mount with the current params', async () => {
  const onFetchData = vi.fn(async (params: ServerSideParams) => pageSlice(params));

  await render(
    <TanTable<Person>
      data={[]}
      columns={columns}
      serverSide
      serverSideHandlers={{ onFetchData, totalRowCount: allRows.length }}
      initialState={{ pagination: { pageIndex: 0, pageSize: 10 }, filterLinkOperator: 'or' }}
    />,
  );

  expect(onFetchData).toHaveBeenCalledTimes(1);
  expect(onFetchData.mock.calls[0][0].filterLinkOperator).toBe('or');
  expect(onFetchData.mock.calls[0][0].pagination).toEqual({ pageIndex: 0, pageSize: 10 });

  await waitForReact(() => {
    expect(firstRowText('name')).toBe('Persona 1');
    expect(pageButton(2)).toBeDefined();
  });
});

it('re-fetches and re-renders when the page changes', async () => {
  const onFetchData = vi.fn(async (params: ServerSideParams) => pageSlice(params));

  await render(
    <TanTable<Person>
      data={[]}
      columns={columns}
      serverSide
      serverSideHandlers={{ onFetchData, totalRowCount: allRows.length }}
      initialState={{ pagination: { pageIndex: 0, pageSize: 10 } }}
    />,
  );

  await waitForReact(() => {
    expect(firstRowText('name')).toBe('Persona 1');
  });

  await clickPage(2);

  await waitForReact(() => {
    expect(firstRowText('name')).toBe('Persona 11');
  });
  expect(onFetchData).toHaveBeenCalledTimes(2);
  expect(onFetchData.mock.calls[1][0].pagination).toEqual({ pageIndex: 1, pageSize: 10 });
  expect(container.textContent).toContain('11-20 of 100');
});

it('keeps selection on the same record across server pages', async () => {
  await render(
    <TanTable<Person>
      data={[]}
      columns={columns}
      getRowId={(row) => String(row.id)}
      enableRowSelection
      serverSide
      serverSideHandlers={{ onFetchData: async (params) => pageSlice(params) }}
      initialState={{ pagination: { pageIndex: 0, pageSize: 10 } }}
    />,
  );

  const firstBox = () => container.querySelector<HTMLInputElement>('tbody input[type="checkbox"]')!;
  await waitForReact(() => expect(firstRowText('name')).toBe('Persona 1'));
  await act(async () => firstBox().click());
  expect(firstBox().checked).toBe(true);
  await clickPage(2);
  await waitForReact(() => expect(firstRowText('name')).toBe('Persona 11'));
  expect(firstBox().checked).toBe(false);
  await clickPage(1);
  await waitForReact(() => expect(firstRowText('name')).toBe('Persona 1'));
  expect(firstBox().checked).toBe(true);
});

it('shows the server row count in the pagination counter', async () => {
  const onFetchData = vi.fn(async (params: ServerSideParams) => pageSlice(params));

  await render(
    <TanTable<Person>
      data={[]}
      columns={columns}
      serverSide
      serverSideHandlers={{ onFetchData, totalRowCount: allRows.length }}
      initialState={{ pagination: { pageIndex: 0, pageSize: 10 } }}
    />,
  );

  await waitForReact(() => {
    expect(container.textContent).toContain('1-10 of 100');
  });
});

it('ignores out-of-order responses', async () => {
  const resolvers: Array<(response: ServerSideResponse<Person>) => void> = [];
  const onFetchData = vi.fn(
    () =>
      new Promise<ServerSideResponse<Person>>((resolve) => {
        resolvers.push(resolve);
      }),
  );
  const apiRef: MutableRefObject<TanTableApiRef<Person> | null> = { current: null };

  await render(
    <TanTable<Person>
      data={[]}
      columns={columns}
      apiRef={apiRef}
      serverSide
      serverSideHandlers={{ onFetchData, totalRowCount: allRows.length }}
      initialState={{ pagination: { pageIndex: 0, pageSize: 10 } }}
    />,
  );
  expect(resolvers).toHaveLength(1);

  await act(async () => {
    resolvers[0]({ data: allRows.slice(0, 10), totalRowCount: 100 });
  });
  await waitForReact(() => {
    expect(firstRowText('name')).toBe('Persona 1');
  });

  // Two requests in flight: page change, then a global filter change
  await act(async () => {
    apiRef.current?.setPage(1);
  });
  expect(resolvers).toHaveLength(2);

  await act(async () => {
    apiRef.current?.setGlobalFilter('uno');
  });
  expect(resolvers).toHaveLength(3);

  // Third request (page 2 + filter) resolves first
  await act(async () => {
    resolvers[2]({ data: [{ id: 999, name: 'Filtrada' }], totalRowCount: 100 });
  });
  await waitForReact(() => {
    expect(firstRowText('name')).toBe('Filtrada');
  });

  // Stale second response (page 2, no filter) must be ignored
  await act(async () => {
    resolvers[1]({ data: [{ id: 998, name: 'Stale' }], totalRowCount: 100 });
  });
  expect(firstRowText('name')).toBe('Filtrada');
  expect(onFetchData).toHaveBeenCalledTimes(3);
});

it('keeps previous data and logs once when a fetch fails', async () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  let fail = false;
  const onFetchData = vi.fn(async (params: ServerSideParams) => {
    if (fail) throw new Error('boom');
    return pageSlice(params);
  });

  try {
    await render(
      <TanTable<Person>
        data={[]}
        columns={columns}
        serverSide
        serverSideHandlers={{ onFetchData, totalRowCount: allRows.length }}
        initialState={{ pagination: { pageIndex: 0, pageSize: 10 } }}
      />,
    );

    await waitForReact(() => {
      expect(firstRowText('name')).toBe('Persona 1');
    });

    fail = true;
    await clickPage(2);

    await waitForReact(() => {
      expect(errorSpy).toHaveBeenCalled();
    });
    expect(firstRowText('name')).toBe('Persona 1');
    expect(errorSpy).toHaveBeenCalledTimes(1);
  } finally {
    errorSpy.mockRestore();
  }
});
