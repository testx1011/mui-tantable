import type { Column } from '@tanstack/react-table';
import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

interface PinningStyleOptions {
  surface?: 'header' | 'cell';
}

const PINNED_Z_INDEX = {
  cell: 2,
  header: 4,
} as const;

const getPinnedEdgeShadow = (
  isLastLeftPinnedColumn: boolean,
  isFirstRightPinnedColumn: boolean,
): ((theme: Theme) => string) | undefined => {
  if (isLastLeftPinnedColumn) {
    return (theme: Theme) =>
      `inset -1px 0 0 ${theme.palette.divider}, inset -10px 0 10px -10px ${alpha(
        theme.palette.common.black,
        0.2,
      )}`;
  }

  if (isFirstRightPinnedColumn) {
    return (theme: Theme) =>
      `inset 1px 0 0 ${theme.palette.divider}, inset 10px 0 10px -10px ${alpha(
        theme.palette.common.black,
        0.2,
      )}`;
  }

  return undefined;
};

export const getCommonPinningStyles = <TData>(
  column: Column<TData, unknown>,
  options?: PinningStyleOptions,
): Record<string, unknown> => {
  const surface = options?.surface ?? 'cell';
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn = isPinned === 'left' && column.getIsLastColumn('left');
  const isFirstRightPinnedColumn = isPinned === 'right' && column.getIsFirstColumn('right');

  return {
    boxShadow: getPinnedEdgeShadow(isLastLeftPinnedColumn, isFirstRightPinnedColumn),
    left: isPinned === 'left' ? `${column.getStart('left')}px` : undefined,
    right: isPinned === 'right' ? `${column.getAfter('right')}px` : undefined,
    opacity: 1,
    position: isPinned ? 'sticky' : 'relative',
    zIndex: isPinned ? PINNED_Z_INDEX[surface] : 0,
    backgroundColor: isPinned ? 'background.paper' : undefined,
    transition: 'background-color 160ms ease, box-shadow 160ms ease',
  } as const;
};
