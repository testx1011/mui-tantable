import type { SxProps, Theme } from '@mui/material/styles';

export interface TanTablePalette {
  bg?: string;
  headerBg?: string;
  pinnedBg?: string;
  rowHoverBg?: string;
  rowSelectedBg?: string;
  rowAlternateBg?: string;
  borderColor?: string;
}

declare module '@mui/material/styles' {
  interface Palette {
    TanTable?: TanTablePalette;
  }
  interface PaletteOptions {
    TanTable?: TanTablePalette;
  }
  interface Components {
    MuiTanTable?: {
      styleOverrides?: {
        root?: SxProps<Theme>;
        tableContainer?: SxProps<Theme>;
        table?: SxProps<Theme>;
        tableHead?: SxProps<Theme>;
        tableBody?: SxProps<Theme>;
        tableFooter?: SxProps<Theme>;
        row?: SxProps<Theme>;
        cell?: SxProps<Theme>;
        columnHeader?: SxProps<Theme>;
        toolbar?: SxProps<Theme>;
        footerContainer?: SxProps<Theme>;
      };
      defaultProps?: Record<string, unknown>;
    };
  }
}
