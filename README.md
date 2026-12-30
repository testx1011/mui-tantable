# mui-tantable

[![License](https://img.shields.io/github/license/testx1011/mui-tantable?style=flat-square)](https://github.com/testx1011/mui-tantable/blob/main/LICENSE)
[![Build (GitHub Actions)](https://img.shields.io/github/actions/workflow/status/testx1011/mui-tantable/ci.yml?style=flat-square)](https://github.com/testx1011/mui-tantable/actions)
[![npm (latest)](https://img.shields.io/npm/v/mui-tantable?style=flat-square)](https://www.npmjs.com/package/mui-tantable)

A React data table built with Material UI and TanStack Table. Define your columns once, then let users sort, filter, edit and export rows. Use local data or fetch one page at a time.

[Try the 13 interactive examples](https://testx1011.github.io/mui-tantable/) · [Quick start](#quick-start) · [Public API](#public-api) · [Changelog](CHANGELOG.md)

## Quick start

In a React app with `react` and `react-dom` matching `^19.2.5`, install the table and its UI dependencies:

```bash
npm install mui-tantable @mui/material@^9 @mui/icons-material@^9 @emotion/react@^11.14 @emotion/styled@^11.14
```

Give each row a stable ID so selections follow the record when rows move or pages change.

```tsx
import { TanTable, type TanTableColumnDef } from 'mui-tantable/core';

type User = { id: number; name: string; email: string };
const columns: TanTableColumnDef<User>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Name', cellType: 'text' },
  { accessorKey: 'email', header: 'Email', cellType: 'email' },
];

const data = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
];

export default function App() {
  return (
    <TanTable
      data={data}
      columns={columns}
      getRowId={(user) => String(user.id)}
      enableRowSelection={true}
      toolbarConfig={{ title: 'My Table' }}
    />
  );
}
```

## Public API

`mui-tantable` exports the full API. Use `/core` for the table and types, `/cells`
for renderers, `/filters` for filter inputs, `/toolbar` for controls and `/locales`
for translations. Each entry supports ESM and CommonJS.

Use `accessorKey` for a field, or `id` and `accessorFn` for a computed value.
`cellType` selects a built-in renderer; `cellConfig` supplies its options.
For a custom `cell`, use `getValue()` for the accessor result and `row.original`
for the source object. Column widths use `size`, `minSize` and `maxSize`.
For editing, enable `enableEditing` and update the source data in
`onEditingRowSave`. Editable fields need an `accessorKey`. Set `editable: false`
for read-only fields or supply a predicate such as `editable: (row) => !row.original.locked`.
With `enableCellSelection`, focus the table region and use the arrow keys to move
between cells. Enter starts cell editing and Escape cancels it.
See [column types](src/types/columns.ts) and [table props](src/types/core.ts).

### Saved preferences and filters

```tsx
<TanTable
  data={users}
  columns={columns}
  storageKey={`users:${userId}`}
  storageVersion={1}
  enableRowSelection
/>
```

`storageKey` opts into local storage for sorting, filters (including search text),
column layout, pagination, density and scroll position. Use a key per user and
table. Omit it for sensitive searches. Increment `storageVersion` to ignore
old preferences. Controlled state takes precedence over saved values.
Changing the key or version remounts the table and discards unsaved edits.

The filter panel applies changes together. Choose **Match all** or **Match any**
for multiple columns. Global search narrows either result. Use `between` for
numeric or date ranges.

With `serverSide` and `serverSideHandlers={{ onFetchData }}`, the table requests
the initial page and subsequent changes. `onFetchData` receives `pagination`
(`pageIndex` starts at zero), `sorting`, `columnFilters`, `filterLinkOperator`
(`and` or `or`) and `globalFilter`. Return a promise resolving to
`{ data: pageRows, totalRowCount }`, where the count includes all filtered pages.
Supply a stable `getRowId` so selection follows records across pages.

With multi-selection enabled, Shift-click a checkbox to select or clear a
range on the current page. Ctrl/Cmd-click a data cell to toggle a row.

### List view

```tsx
<TanTable
  data={data}
  columns={columns}
  enableListView={true}
  renderListViewItem={(row) => (
    <div style={{ padding: 12, display: 'flex', alignItems: 'center' }}>
      <img
        src={row.original.avatar}
        alt="avatar"
        style={{ width: 40, height: 40, borderRadius: 20 }}
      />
      <div style={{ marginLeft: 12 }}>
        <div>{row.original.name}</div>
        <div style={{ color: '#666' }}>{row.original.email}</div>
      </div>
    </div>
  )}
/>
```

## Development

Use Node.js 24 and the pnpm version pinned in `package.json`.

```bash
git clone https://github.com/testx1011/mui-tantable.git
cd mui-tantable
pnpm install
pnpm playground
```

- `pnpm run lint` — checks the library and playground with Oxlint.
- `pnpm run format` — formats the library and playground with Oxfmt.

- `pnpm run build` — compiles the library (uses `tsdown` + declarations build).
- `pnpm run build:playground` — builds the playground into `playground/dist`.
- `pnpm run pretest` — installs the Chromium headless shell for the project's Playwright version.
- `pnpm run test:run` — runs the test suite once after browser setup.
- `pnpm exec playwright install --only-shell chromium firefox webkit` — prepares all three browsers. Set `TEST_ALL_BROWSERS=1` in the environment before `pnpm run test:run` to match CI.
- `pnpm exec vitest run --browser.enabled=false src/__tests__/ssr.test.tsx` — checks rendering in Node. Browser tests also hydrate and sort the server markup without the deferred toolbar and pagination.
- `pnpm exec vitest run --mode perf src/__tests__/virtualization.perf.test.tsx` — measures 10k, 50k and 100k rows and checks the number of mounted rows and scrolling to the end.

**Screen reader check (manual).** Run `pnpm run playground`, start NVDA (or Windows Narrator with `Win+Ctrl+Enter`) in Firefox, and walk through each scenario listening for:

- Tab reaches the table and announces its name, then "row 1, column 1".
- Arrow keys announce each cell's content and position.
- `Enter` on a header announces "sorted ascending/descending".
- Row checkboxes announce their label and checked state.
- Filter and edit fields announce their label; invalid ranges announce the `role="alert"` message.
- Page changes are announced (live region) without double speaking.

If something is silent or announced twice, open an issue with the scenario and step.

## Contributing

[Contribution guide](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Report a vulnerability](SECURITY.md)

## ☕ Support

If you find this project useful, you can buy me a coffee!

[![Buy me a coffee](https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=&slug=testx1011&button_colour=FFDD00&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=ffffff)](https://www.buymeacoffee.com/testx1011)
