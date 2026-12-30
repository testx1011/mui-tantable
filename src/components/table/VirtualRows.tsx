import { useEffect, useImperativeHandle, type ReactNode, type RefObject } from 'react';
import { useVirtualizer, type Virtualizer } from '@tanstack/react-virtual';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import type { Density } from '../../types/core';

interface Props {
  count: number;
  density: Density;
  colSpan: number;
  containerRef: RefObject<HTMLElement | null>;
  virtualizerRef: RefObject<Virtualizer<HTMLElement, Element> | null>;
  children: (start: number, end: number) => ReactNode;
}

export default function VirtualRows({
  count,
  density,
  colSpan,
  containerRef,
  virtualizerRef,
  children,
}: Props): ReactNode {
  const virtualizer = useVirtualizer<HTMLElement, Element>({
    count,
    getScrollElement: () => containerRef.current,
    estimateSize: () => (density === 'compact' ? 37 : density === 'comfortable' ? 77 : 53),
    overscan: 5,
  });
  useImperativeHandle(virtualizerRef, () => virtualizer, [virtualizer]);
  useEffect(() => {
    virtualizer.measure();
  }, [virtualizer, count, density]);

  const items = virtualizer.getVirtualItems();
  if (!items.length) return null;
  const first = items[0];
  const last = items[items.length - 1];
  const spacer = (height: number) => (
    <TableRow aria-hidden style={{ height }}>
      <TableCell colSpan={colSpan} style={{ padding: 0, border: 0 }} />
    </TableRow>
  );
  return (
    <>
      {spacer(first.start)}
      {children(first.index, last.index + 1)}
      {spacer(virtualizer.getTotalSize() - last.end)}
    </>
  );
}
