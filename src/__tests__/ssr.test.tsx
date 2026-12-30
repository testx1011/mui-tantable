import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { TanTable } from '../components/TanTable';

const table = (
  <TanTable
    columns={[{ accessorKey: 'name', header: 'Nombre' }]}
    data={[{ name: 'Zoe' }, { name: 'Ana' }]}
    showToolbar={false}
    showPagination={false}
  />
);

it('renders the table header and rows on the server', () => {
  const html = renderToString(table);
  expect(html).toContain('Nombre');
  expect(html).toContain('Zoe');
  expect(html).toContain('Ana');
});

it.runIf(typeof document !== 'undefined')(
  'hydrates existing rows and enables sorting',
  async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const errors = vi.spyOn(console, 'error');
    const onRecoverableError = vi.fn();
    const container = document.body.appendChild(document.createElement('div'));
    let root: Root | undefined;
    try {
      container.innerHTML = renderToString(table);
      const firstRow = () => container.querySelector('tbody tr');
      const serverRow = firstRow();
      expect(serverRow?.textContent).toContain('Zoe');

      await act(async () => {
        root = hydrateRoot(container, table, { onRecoverableError });
      });
      expect(firstRow()).toBe(serverRow);
      await act(async () => {
        container.querySelector<HTMLElement>('.MuiTableSortLabel-root')!.click();
      });
      expect(firstRow()?.textContent).toContain('Ana');
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(errors).not.toHaveBeenCalled();
    } finally {
      await act(async () => root?.unmount());
      container.remove();
      errors.mockRestore();
      vi.unstubAllGlobals();
    }
  },
);
