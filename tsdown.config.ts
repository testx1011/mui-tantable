import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    core: 'src/core.ts',
    cells: 'src/cells.ts',
    filters: 'src/filters.ts',
    toolbar: 'src/toolbar.ts',
    locales: 'src/locales.ts',
  },
  format: ['esm', 'cjs'],
  fixedExtension: false,
  dts: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: 'es2022',
  deps: {
    neverBundle: [
      'react',
      'react-dom',
      '@mui/material',
      '@mui/icons-material',
      '@emotion/react',
      '@emotion/styled',
      '@tanstack/react-table',
      '@tanstack/react-virtual',
    ],
  },
});
