import React, { useState, useRef } from 'react';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ClearIcon from '@mui/icons-material/Clear';
import type { Header, SortDirection } from '@tanstack/react-table';
import type { TanTableColumnDef } from '../types/columns';
import { useLocaleText } from '../hooks/useLocaleText';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TableSortLabel from '@mui/material/TableSortLabel';
import Divider from '@mui/material/Divider';

interface ColumnHeaderProps<TData, TValue> {
  header: Header<TData, TValue>;
  title: React.ReactNode;
  enableResizing?: boolean;
  enableReordering?: boolean;
  cellPadding?: string;
  className?: string;
}

const escapeAttributeSelectorValue = (value: string): string => {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(value);
  }

  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
};

export function ColumnHeader<TData, TValue>({
  header,
  title,
  enableResizing,
  enableReordering,
  cellPadding,
  className,
}: ColumnHeaderProps<TData, TValue>): React.ReactElement {
  const { column } = header;
  const table = header.getContext().table;
  const locale = useLocaleText();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);

  const isPinned = column.getIsPinned();
  const isSorted = column.getIsSorted();

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handlePin = (position: 'left' | 'right' | false) => {
    column.pin(position);
    handleCloseMenu();
  };

  const handleSort = (direction: SortDirection | false) => {
    if (direction === false) {
      column.clearSorting();
    } else {
      column.toggleSorting(direction === 'desc');
    }
    handleCloseMenu();
  };

  const handleHide = () => {
    column.toggleVisibility(false);
    handleCloseMenu();
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent) => {
    if (!enableReordering) return;
    // if a resize is in progress, prevent column reorder drag
    if (isResizingRef.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    setIsDragging(true);
    e.dataTransfer.setData('colId', column.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    if (!enableReordering) return;
    e.preventDefault();
    setIsDropTarget(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!enableReordering) return;
    e.preventDefault();
    // Check if we are moving to a child element
    if (e.currentTarget.contains(e.relatedTarget as Node)) {
      return;
    }
    setIsDropTarget(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!enableReordering) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!enableReordering) return;
    e.preventDefault();
    setIsDropTarget(false);
    const draggedId = e.dataTransfer.getData('colId');
    const targetId = column.id;

    if (draggedId && draggedId !== targetId) {
      const currentOrder = table.getState().columnOrder;
      const allColumns = table.getAllLeafColumns().map((c) => c.id);
      const columnOrder = currentOrder.length > 0 ? currentOrder : allColumns;

      const oldIndex = columnOrder.indexOf(draggedId);
      const newIndex = columnOrder.indexOf(targetId);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newOrder = [...columnOrder];
        newOrder.splice(oldIndex, 1);
        newOrder.splice(newIndex, 0, draggedId);
        table.setColumnOrder(newOrder);
      }
    }
    setIsDragging(false);
  };

  // Track whether the user is currently using the resize handle
  const isResizingRef = useRef(false);
  const resizeHandleRef = useRef<HTMLDivElement | null>(null);
  const isResizing = header.column.getIsResizing();

  const handleAutoResize = () => {
    const columnDef = column.columnDef as TanTableColumnDef<TData>;
    const minSize = columnDef.minSize ?? 50;
    const maxSize = columnDef.maxSize ?? Number.MAX_SAFE_INTEGER;

    let maxMeasuredWidth = 0;
    const measureElement = (element: Element | null) => {
      if (!(element instanceof HTMLElement)) return;
      maxMeasuredWidth = Math.max(
        maxMeasuredWidth,
        Math.ceil(element.scrollWidth),
        Math.ceil(element.getBoundingClientRect().width),
      );
    };

    const headerCell = resizeHandleRef.current?.closest('th') ?? null;
    measureElement(headerCell);

    if (headerCell) {
      measureElement(headerCell.querySelector('.MuiTableSortLabel-root'));
      measureElement(headerCell.querySelector('.MuiTableSortLabel-label'));
    }

    const tableElement = headerCell?.closest('table') ?? null;
    if (tableElement) {
      const escapedColumnId = escapeAttributeSelectorValue(column.id);
      tableElement
        .querySelectorAll(`td[data-col-id="${escapedColumnId}"]`)
        .forEach((cell) => measureElement(cell));
    }

    const sizeWithPadding = Math.ceil(maxMeasuredWidth + 24);
    const nextSize = Math.max(minSize, Math.min(maxSize, sizeWithPadding));
    table.setColumnSizing((prev) => ({
      ...prev,
      [column.id]: nextSize,
    }));
  };

  return (
    <Box
      className={className}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        position: 'relative',
        opacity: isDragging ? 'action.disabledOpacity' : 1,
        cursor: enableReordering ? 'grab' : 'default',
        borderRadius: isDragging ? 1 : 0,
        p: cellPadding || 2,
        backgroundColor: isDragging
          ? 'background.paper'
          : isDropTarget
            ? 'action.hover'
            : 'transparent',
        zIndex: isDragging ? 6 : 'auto',
        transform: isDragging ? 'translateZ(0)' : 'none',
        transition:
          'background-color 160ms ease, box-shadow 160ms ease, opacity 160ms ease, border-radius 160ms ease',
        '&:active': {
          cursor: enableReordering ? 'grabbing' : 'default',
        },
      }}
      draggable={enableReordering}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexGrow: 1,
          cursor: column.getCanSort() ? 'pointer' : 'default',
        }}
      >
        {column.getCanSort() ? (
          <TableSortLabel
            active={!!isSorted}
            direction={isSorted || 'asc'}
            onClick={column.getToggleSortingHandler()}
            sx={{ flexGrow: 1 }}
          >
            {title}
          </TableSortLabel>
        ) : (
          title
        )}
        {isPinned && (
          <PushPinIcon
            fontSize="small"
            sx={{
              ml: 0.5,
              fontSize: '0.875rem',
              color: 'text.secondary',
              transform: isPinned === 'right' ? 'rotate(90deg)' : 'none',
            }}
          />
        )}
      </Box>
      <IconButton
        size="small"
        onClick={handleOpenMenu}
        aria-label={`${locale.actionOpenMenu}: ${typeof title === 'string' ? title : column.id}`}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchorEl)}
        sx={{
          opacity: anchorEl ? 1 : 0,
          transition: 'opacity 0.2s',
          '.MuiTableCell-root:hover &': { opacity: 1 },
          '&:focus-visible': { opacity: 1 },
        }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>
      {enableResizing && (
        <Box
          ref={resizeHandleRef}
          data-column-resize-handle="true"
          draggable={false}
          onDragStart={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
          onPointerDown={(e) => {
            if (e.detail > 1) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }

            // mark resizing so dragstart doesn't trigger reordering
            isResizingRef.current = true;
            // Prevent parent column drag/reorder from starting when resizing
            e.stopPropagation();
            const handler = header.getResizeHandler();
            if (handler) handler(e as React.PointerEvent<HTMLDivElement>);

            // listen for pointer up/cancel to clear resizing flag
            const clearResizeState = () => {
              isResizingRef.current = false;
              window.removeEventListener('pointerup', clearResizeState);
              window.removeEventListener('pointercancel', clearResizeState);
            };
            window.addEventListener('pointerup', clearResizeState);
            window.addEventListener('pointercancel', clearResizeState);
          }}
          onDoubleClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            isResizingRef.current = false;
            handleAutoResize();
          }}
          onClick={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            right: -5,
            top: 0,
            height: '100%',
            width: 10,
            maxWidth: 10,
            overflow: 'hidden',
            cursor: 'col-resize',
            userSelect: 'none',
            touchAction: 'none',
            color: isResizing ? 'primary.main' : 'divider',
            zIndex: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '&:hover': {
              color: 'primary.main',
              '& .icon-separator rect': {
                width: 3,
                rx: 1.5,
                x: 10.5,
              },
            },
            ...(isResizing && {
              '& .icon-separator rect': {
                width: 3,
                rx: 1.5,
                x: 10.5,
              },
            }),
            '& svg': {
              pointerEvents: 'none',
            },
          }}
        >
          <Box
            className="icon-separator"
            draggable={false}
            onDragStart={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 39,
              color: 'inherit',
              transition: 'color 120ms ease',
              userSelect: 'none',
              pointerEvents: 'auto',
            }}
          >
            <svg
              focusable="false"
              aria-hidden="true"
              viewBox="0 0 24 24"
              width={16}
              height={24}
              role="presentation"
            >
              <rect width="1" height="24" x="11.5" rx="0.5" fill="currentColor" />
            </svg>
          </Box>
        </Box>
      )}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        onClick={(e) => e.stopPropagation()}
      >
        <MenuItem onClick={() => handleSort('asc')} disabled={!column.getCanSort()}>
          <ListItemIcon>
            <ArrowUpwardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{locale.columnMenuSortAsc}</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleSort('desc')} disabled={!column.getCanSort()}>
          <ListItemIcon>
            <ArrowDownwardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{locale.columnMenuSortDesc}</ListItemText>
        </MenuItem>

        {isSorted && (
          <MenuItem onClick={() => handleSort(false)}>
            <ListItemIcon>
              <ClearIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{locale.columnMenuClearSort}</ListItemText>
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={() => handlePin('left')} selected={isPinned === 'left'}>
          <ListItemIcon>
            <PushPinIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{locale.columnMenuPinLeft}</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handlePin('right')} selected={isPinned === 'right'}>
          <ListItemIcon>
            <PushPinIcon fontSize="small" sx={{ transform: 'rotate(90deg)' }} />
          </ListItemIcon>
          <ListItemText>{locale.columnMenuPinRight}</ListItemText>
        </MenuItem>
        {isPinned && (
          <MenuItem onClick={() => handlePin(false)}>
            <ListItemIcon>
              <PushPinOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{locale.columnMenuUnpin}</ListItemText>
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleHide}>
          <ListItemIcon>
            <VisibilityOffIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{locale.columnMenuHide}</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
}
