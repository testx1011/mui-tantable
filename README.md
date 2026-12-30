# 🚀 Mui TanTable

[![GitHub stars](https://img.shields.io/github/stars/testx1011/mui-tantable?style=flat-square&logo=github)](https://github.com/testx1011/mui-tantable/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/testx1011/mui-tantable?style=flat-square&logo=github)](https://github.com/testx1011/mui-tantable/network/members)
[![GitHub issues](https://img.shields.io/github/issues/testx1011/mui-tantable?style=flat-square&logo=github)](https://github.com/testx1011/mui-tantable/issues)
[![GitHub pull requests](https://img.shields.io/github/issues-pr/testx1011/mui-tantable?style=flat-square&logo=github)](https://github.com/testx1011/mui-tantable/pulls)
[![License](https://img.shields.io/github/license/testx1011/mui-tantable?style=flat-square)](https://github.com/testx1011/mui-tantable/blob/main/LICENSE)
[![Code of Conduct](https://img.shields.io/badge/code%20of%20conduct-Contributor%20Covenant-blue?style=flat-square)](CODE_OF_CONDUCT.md)
[![Build (GitHub Actions)](https://img.shields.io/github/actions/workflow/status/testx1011/mui-tantable/ci.yml?style=flat-square)](https://github.com/testx1011/mui-tantable/actions)
[![npm (latest)](https://img.shields.io/npm/v/mui-tantable?style=flat-square)](https://www.npmjs.com/package/mui-tantable)
[![npm downloads](https://img.shields.io/npm/dw/mui-tantable?style=flat-square)](https://www.npmjs.com/package/mui-tantable)
[![Socket Badge](https://badge.socket.dev/npm/package/mui-tantable/0.1.9)](https://badge.socket.dev/npm/package/mui-tantable/0.1.9)

A table component based on TanStack Table and Material‑UI (MUI) designed for feature-rich, high-performance, and accessible lists and tables. ✨

**Status**: 🛠️ development — core functionality implemented (virtualization, cell selection, keyboard shortcuts, list view, expandable search).

**Repository:** 🔗 https://github.com/testx1011/mui-tantable

**📚 Documentation**

- [CONTRIBUTING](CONTRIBUTING.md)
- [CODE OF CONDUCT](CODE_OF_CONDUCT.md)
- [SECURITY](SECURITY.md)
- [CHANGELOG](CHANGELOG.md)

**Quick Install (clone from GitHub)**

```bash
git clone https://github.com/testx1011/mui-tantable.git
cd mui-tantable
pnpm install
# or
# npm install
```

**Install from npm**

```bash
pnpm add mui-tantable
# or
# npm install mui-tantable
# or
# yarn add mui-tantable
```

### Peer Dependencies

mui-tantable requires the following peer dependencies. Install them along with the package:

```bash
pnpm add @mui/material@^9 @mui/icons-material@^9 @emotion/react@^11.14 @emotion/styled@^11.14
# or
# npm install @mui/material@^9 @mui/icons-material@^9 @emotion/react@^11.14 @emotion/styled@^11.14
# or
yarn add @mui/material@^9 @mui/icons-material@^9 @emotion/react@^11.14 @emotion/styled@^11.14
```

> **Note:** `react` and `react-dom` are also peer dependencies but are usually already installed in your project.

**🎯 Goal**

- Provide a highly customizable and efficient table for React applications with MUI styling.
- Offer Data Grid features (filtering, sorting, pagination, selection, virtualization, and list view).

**✨ Key Features**

- ⚙️ **Flexible Rendering**: Columns defined with `ColumnDef` and custom renderers.
- ⚡️ **Virtualization**: Supports `@tanstack/react-virtual` for thousands of rows.
- 🧠 **Smart Virtualization**: Auto-enables when many rows are rendered (`virtualizationThreshold`, default `100`), with manual override via `enableVirtualization`.
- 📋 **List View**: `enableListView` + `renderListViewItem` to present data in a single-column list view style (inspired by MUI X List View).
- 🔘 **Cell & Row Selection**: Visual cell selection and multi-row selection.
- ⌨️ **Keyboard Shortcuts**: `Ctrl+C` copies cell/row content in tabular format compatible with Excel/Sheets.
- 🔎 **Expandable Search**: Search UI with animation MUI Data Grid quick filter style.
- ✍️ **In-cell / In-row Editing**: Support for cell-by-cell or row-by-row editing modes (configurable).
- 🧭 **Toolbar**: Search, column visibility, export (CSV/Excel/JSON), density options, and view switcher (grid/list).

**📁 Project Structure (summary)**

- `src/components/TanTable.tsx` — main component.
- `src/components/TableToolbar.tsx` — toolbar (search, export, density, view switcher).
- `src/components/table-toolbar/ExpandableSearch.tsx` — expandable search.
- `src/components/cells/*` — cell renderers (text, number, date, avatar...).
- `src/components/filters/*` — built-in filters.
- `src/utils/*` — exporters, formatters, and utilities.
  **Requirements**

- For local development, use Node.js 24 and the pnpm version in `package.json`.
- Applications need `react` and `react-dom` matching `^19.2.5`.
- Dependencies managed in `package.json`.

**🧰 Installation (local development)**

```bash
# clone the repo
git clone https://github.com/testx1011/mui-tantable.git
cd mui-tantable

# install dependencies
pnpm install

# build the package
pnpm run build
```

**⚡ Basic Usage**
Minimal example with `TanTable`:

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

**Public API**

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

**Saved preferences and filters**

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

**Enable List View**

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

**🛠️ Useful Commands**

- `pnpm run build` — compiles the library (uses `tsdown` + declarations build).
- `pnpm run playground` — starts the local Vite playground at `http://localhost:5173`.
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

- `pnpm run lint` — checks the library and playground with Oxlint.
- `pnpm run format` — formats the library and playground with Oxfmt.

**Development and Testing**

- Keep `typescript` and `oxlint` clean (if configured).
- Run `pnpm run build` after type or export changes.

**🙌 Quick Contribution Guide**
See [CONTRIBUTING](CONTRIBUTING.md) for complete details: from cloning the repo to PR workflow and code standards.

- Open an issue to discuss large changes.
- Create small, focused PRs; include the objective and examples when possible.

---

## 🚧 Roadmap - Pending Improvements

### 🟢 Easy

| #   | Feature               | Description                                                                   | Status  |
| --- | --------------------- | ----------------------------------------------------------------------------- | ------- |
| 1   | **Row Numbering**     | Display row number in each row                                                | ✅ Done |
| 2   | **Sticky Pagination** | Make pagination sticky/fixed when scrolling                                   | ✅ Done |
| 3   | **Currency Cell**     | Cell type for currency formatted with symbol and decimals                     | ✅ Done |
| 4   | **Image Cell**        | Cell type to display images with preview                                      | ✅ Done |
| 5   | **Extended Keyboard** | More shortcuts: `Delete` (clear selection), `Enter` (edit), `Escape` (cancel) | ✅ Done |

### 🟡 Medium

| #   | Feature                | Description                                             | Status  |
| --- | ---------------------- | ------------------------------------------------------- | ------- |
| 1   | **Footer with Totals** | Display sum, avg, count on numeric columns              | ✅ Done |
| 2   | **Export to PDF**      | Save as PDF using the browser print dialog              | ✅ Done |
| 3   | **Cell Validation**    | Inline validation with error messages in editable cells | ✅ Done |
| 4   | **Undo/Redo**          | Undo and redo changes in edit mode                      | ✅ Done |
| 5   | **Infinite Scroll**    | Lazy loading as alternative to traditional pagination   | ✅ Done |
| 6   | **Column grouping**    | Organize leaf headers under shared headings             | ✅ Done |

---

## ☕ Support

If you find this project useful, you can buy me a coffee!

[![Buy me a coffee](https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=&slug=testx1011&button_colour=FFDD00&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=ffffff)](https://www.buymeacoffee.com/testx1011)
