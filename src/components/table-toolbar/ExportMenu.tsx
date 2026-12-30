import type { Table } from '@tanstack/react-table';
import type { ExportFormat } from '../../types/toolbar';
import { JSX } from 'react';
import { useLocaleText } from '../../hooks/useLocaleText';

import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';

export interface Props<TData> {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  exportFormats: ExportFormat[];
  handleExport: (format: string) => void;
  table: Table<TData>;
  menuId?: string;
  labelledBy?: string;
}

export function ExportMenu<TData>({
  anchorEl,
  open,
  onClose,
  exportFormats,
  handleExport,
  menuId,
  labelledBy,
}: Props<TData>): JSX.Element {
  const locale = useLocaleText();
  return (
    <Menu
      id={menuId}
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      slotProps={{ list: { 'aria-labelledby': labelledBy } }}
    >
      {exportFormats.includes('csv' as ExportFormat) && (
        <MenuItem onClick={() => handleExport('csv')}>{locale.exportCSV}</MenuItem>
      )}
      {exportFormats.includes('excel' as ExportFormat) && (
        <MenuItem onClick={() => handleExport('excel')}>{locale.exportExcel}</MenuItem>
      )}
      {exportFormats.includes('json' as ExportFormat) && (
        <MenuItem onClick={() => handleExport('json')}>{locale.exportJSON}</MenuItem>
      )}
      {exportFormats.includes('pdf' as ExportFormat) && (
        <MenuItem onClick={() => handleExport('pdf')}>{locale.exportPDF}</MenuItem>
      )}
      <Divider />
      <MenuItem onClick={() => handleExport('print')}>{locale.exportPrint}</MenuItem>
    </Menu>
  );
}
