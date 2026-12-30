import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { TanTable } from '../components/TanTable';
import '../components/EditCell';
import '../components/cells/ActionCell';
import '../components/cells/NumberCell';
import type { TanTableColumnDef } from '../types/columns';

const original = { id: 1, name: 'Ana', age: 30 };
type Person = typeof original;
const columns: TanTableColumnDef<Person>[] = [
  { accessorKey: 'id', header: 'ID', editable: false },
  { id: 'display', header: 'Display', cell: () => 'Info' },
  {
    accessorKey: 'name',
    header: 'Name',
    validation: {
      validateOnChange: true,
      rules: [{ type: 'required', message: 'Name required' }],
    },
  },
  {
    accessorKey: 'age',
    header: 'Age',
    cellType: 'number',
    validation: {
      validateOnBlur: false,
      rules: [
        { type: 'required', message: 'Age required' },
        { type: 'min', value: 18, message: 'Adults only' },
      ],
    },
  },
  { id: 'actions', header: 'Actions', cellType: 'action', cellConfig: { actions: [] } },
];

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let container: HTMLDivElement;
let root: Root;
const save = vi.fn<(person: Person) => void>();
const cancel = vi.fn();
const savedEvent = vi.fn();

function EditableTable() {
  const [data, setData] = useState([original, { id: 2, name: 'Bob', age: 41 }]);
  return (
    <TanTable
      columns={columns}
      data={data}
      enableEditing
      enableCellSelection
      editMode="row"
      showToolbar={false}
      showPagination={false}
      onEvent={(event) => {
        if (event.type === 'editSave') savedEvent(event);
      }}
      onEditingRowSave={(person) => {
        save(person);
        setData((rows) => rows.map((row) => (row.id === person.id ? person : row)));
      }}
      onEditingRowCancel={cancel}
    />
  );
}

beforeEach(async () => {
  save.mockClear();
  cancel.mockClear();
  savedEvent.mockClear();
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  await act(async () => root.render(<EditableTable />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

const row = () => container.querySelector('tbody tr')!;
const key = (keys: string) => act(async () => userEvent.keyboard(keys));
const action = (label: string) =>
  act(async () =>
    row().querySelector<HTMLButtonElement>(`[aria-label="${label} changes"]`)!.click(),
  );

async function edit() {
  await act(async () => userEvent.dblClick(row().children[2]));
  const inputs = container.querySelectorAll<HTMLInputElement>('tbody input');
  expect(inputs).toHaveLength(2);
  return inputs;
}

it('saves a single merged row and keeps the other row and locked ID intact', async () => {
  const [name, age] = await edit();
  await act(async () => userEvent.fill(name, 'Ada'));
  await act(async () => userEvent.fill(age, '33'));
  await action('Save');
  expect(save.mock.calls).toEqual([[{ id: 1, name: 'Ada', age: 33 }]]);
  expect(row().querySelector('input')).toBeNull();
  expect(row().nextElementSibling?.textContent).toContain('Bob');
});

it('validates on change and blocks saving an invalid sibling with Enter', async () => {
  const [name, age] = await edit();
  await act(async () => userEvent.fill(name, ''));
  expect(row().textContent).toContain('Name required');
  await act(async () => userEvent.fill(age, '31'));
  await key('{Enter}');
  expect(save).not.toHaveBeenCalled();
  await act(async () => userEvent.fill(name, 'Ada'));
  expect(row().textContent).not.toContain('Name required');
  await key('{Enter}');
  expect(save.mock.calls).toEqual([[{ id: 1, name: 'Ada', age: 31 }]]);
});

it('validates the entire draft on Save even when blur validation is disabled', async () => {
  const [name, age] = await edit();
  await act(async () => userEvent.fill(age, ''));
  expect(age.value).toBe('');
  await act(async () => name.focus());
  expect(row().textContent).not.toContain('Age required');
  await action('Save');
  expect(save).not.toHaveBeenCalled();
  expect(savedEvent).not.toHaveBeenCalled();
  expect(row().textContent).toContain('Age required');
  await act(async () => userEvent.fill(age, '17'));
  await action('Save');
  expect(row().textContent).toContain('Adults only');
  await act(async () => userEvent.fill(age, '18'));
  await action('Save');
  expect(save.mock.calls).toEqual([[{ ...original, age: 18 }]]);
  expect(savedEvent).toHaveBeenCalledTimes(1);
});

it('discards drafts once per Escape or Cancel and leaves history empty', async () => {
  const [name] = await edit();
  await act(async () => userEvent.fill(name, 'Temp'));
  await key('{Escape}');
  expect(cancel).toHaveBeenCalledTimes(1);
  const [reopened] = await edit();
  expect(reopened.value).toBe('Ana');
  await act(async () => userEvent.fill(reopened, 'Temp'));
  await action('Cancel');
  expect(cancel).toHaveBeenCalledTimes(2);
  await shortcut('z');
  expect(save).not.toHaveBeenCalled();
  expect(row().textContent).toContain('Ana');
});

async function shortcut(key: string, shiftKey = false) {
  const target = container.querySelector<HTMLElement>('[tabindex="0"]')!;
  await act(async () => {
    target.focus();
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, ctrlKey: true, shiftKey, bubbles: true }),
    );
  });
}

it('leaves navigation and native undo to form fields while editing', async () => {
  const [name] = await edit();
  await act(async () => userEvent.fill(name, 'Ada'));
  await key('{Enter}');
  const [editor] = await edit();
  const cell = editor.closest('td')!;
  const combo = document.createElement('div');
  combo.setAttribute('role', 'combobox');
  const rich = document.createElement('div');
  rich.contentEditable = 'true';
  cell.append(combo, rich, document.createElement('textarea'), document.createElement('select'));
  await act(async () => {
    for (const target of cell.querySelectorAll(
      'input, textarea, select, [role="combobox"], [contenteditable]',
    )) {
      for (const key of ['Backspace', 'ArrowLeft', 'z']) {
        const event = new KeyboardEvent('keydown', {
          key,
          ctrlKey: key === 'z',
          bubbles: true,
          cancelable: true,
        });
        expect(target.dispatchEvent(event)).toBe(true);
      }
    }
  });
  expect(save).toHaveBeenCalledTimes(1);
});

it('undoes and redoes committed rows and discards redo after a new edit', async () => {
  const [name] = await edit();
  await act(async () => userEvent.fill(name, 'Ada'));
  await key('{Enter}');
  await shortcut('z');
  expect(row().textContent).toContain('Ana');
  await shortcut('Z', true);
  expect(row().textContent).toContain('Ada');
  await shortcut('z');
  const [next] = await edit();
  await act(async () => userEvent.fill(next, 'Eva'));
  await action('Save');
  await shortcut('y');
  expect(save.mock.calls.map(([person]) => person.name)).toEqual([
    'Ada',
    'Ana',
    'Ada',
    'Ana',
    'Eva',
  ]);
});
