import { createElement, lazy, type ComponentType } from 'react';
import type { CellType } from '../../../types/cells';

const cells = {
  avatar: lazy(() => import('../../cells/AvatarCell').then((m) => ({ default: m.AvatarCell }))),
  boolean: lazy(() => import('../../cells/BooleanCell').then((m) => ({ default: m.BooleanCell }))),
  chip: lazy(() => import('../../cells/ChipCell').then((m) => ({ default: m.ChipCell }))),
  currency: lazy(() =>
    import('../../cells/CurrencyCell').then((m) => ({ default: m.CurrencyCell })),
  ),
  date: lazy(() => import('../../cells/DateCell').then((m) => ({ default: m.DateCell }))),
  email: lazy(() => import('../../cells/EmailCell').then((m) => ({ default: m.EmailCell }))),
  image: lazy(() => import('../../cells/ImageCell').then((m) => ({ default: m.ImageCell }))),
  link: lazy(() => import('../../cells/LinkCell').then((m) => ({ default: m.LinkCell }))),
  number: lazy(() => import('../../cells/NumberCell').then((m) => ({ default: m.NumberCell }))),
  progress: lazy(() =>
    import('../../cells/ProgressCell').then((m) => ({ default: m.ProgressCell })),
  ),
  text: lazy(() => import('../../cells/TextCell').then((m) => ({ default: m.TextCell }))),
} satisfies Record<Exclude<CellType, 'action' | 'custom'>, unknown>;

export function ResolvedCell({
  cellType,
  ...props
}: {
  cellType: string;
  [key: string]: unknown;
}): React.ReactNode {
  if (!Object.prototype.hasOwnProperty.call(cells, cellType)) return null;
  const Component = cells[cellType as keyof typeof cells] as unknown as ComponentType<unknown>;
  return createElement(Component, props);
}
