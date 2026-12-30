import type { Density } from '../../types/core';
import { JSX } from 'react';
import { useLocaleText } from '../../hooks/useLocaleText';

import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

interface Props {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  density?: Density;
  onDensityChange?: (d: Density) => void;
  menuId?: string;
  labelledBy?: string;
}

export function DensityMenu({
  anchorEl,
  open,
  onClose,
  density,
  onDensityChange,
  menuId,
  labelledBy,
}: Props): JSX.Element {
  const locale = useLocaleText();
  return (
    <Menu
      id={menuId}
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      slotProps={{ list: { 'aria-labelledby': labelledBy } }}
    >
      <MenuItem
        onClick={() => {
          onDensityChange?.('compact');
          onClose();
        }}
        selected={density === 'compact'}
      >
        {locale.densityCompact}
      </MenuItem>
      <MenuItem
        onClick={() => {
          onDensityChange?.('standard');
          onClose();
        }}
        selected={density === 'standard'}
      >
        {locale.densityStandard}
      </MenuItem>
      <MenuItem
        onClick={() => {
          onDensityChange?.('comfortable');
          onClose();
        }}
        selected={density === 'comfortable'}
      >
        {locale.densityComfortable}
      </MenuItem>
    </Menu>
  );
}
