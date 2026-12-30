import { createElement, lazy, Suspense, type ComponentType, useContext, useMemo } from 'react';
import type { TanTableColumnDef, CellRendererProps } from '../../../types/columns';
import { smartFilter } from '../../../utils/filters';
import { flexRender } from '@tanstack/react-table';
import { ResolvedCell } from './CellResolver';
import { canEdit } from './useEditingState';

const LazyEditCell = lazy(() =>
  import('../../EditCell').then((m) => ({ default: m.EditCell })),
) as typeof import('../../EditCell').EditCell;

type ActionRendererProps<TData> = CellRendererProps<TData> & {
  isEditing: boolean;
  onSave: () => void;
  onCancel: () => void;
};

type BuiltInActionComponent = ComponentType<ActionRendererProps<unknown>>;

const LazyActionCell = lazy(() =>
  import('../../cells/ActionCell').then((m) => ({ default: m.ActionCell })),
) as unknown as React.LazyExoticComponent<BuiltInActionComponent>;

function renderBuiltInCell<TData>(
  cellType: TanTableColumnDef<TData>['cellType'],
  props: CellRendererProps<TData>,
): React.ReactNode | undefined {
  if (!cellType || cellType === 'action' || cellType === 'custom') {
    return undefined;
  }

  return createElement(
    Suspense,
    { fallback: null },
    createElement(ResolvedCell, { cellType, ...props }),
  );
}

function renderBuiltInActionCell<TData>(props: ActionRendererProps<TData>): React.ReactNode {
  return createElement(
    Suspense,
    { fallback: null },
    createElement(LazyActionCell as React.ComponentType<ActionRendererProps<TData>>, props),
  );
}

/**
 * Returns a new column array where each column has its `filterFn` and `cell`
 * renderer augmented based on `cellType` and editing state.
 */
export function useEnhancedColumns<TData>(
  columns: TanTableColumnDef<TData>[],
  EditingContext: React.Context<
    ReturnType<typeof import('./useEditingState').useEditingState<TData>>
  >,
): TanTableColumnDef<TData>[] {
  return useMemo<TanTableColumnDef<TData>[]>(() => {
    return columns.map((col) => {
      const column: TanTableColumnDef<TData> = { ...col };

      if (!column.filterFn) {
        column.filterFn = smartFilter;
      }

      const originalCell = column.cell;

      column.cell = function EnhancedCell(props: CellRendererProps<TData>) {
        const {
          editingData,
          setEditingData,
          isRowEditing,
          isCellEditing,
          save,
          cancel,
          showValidation,
        } = useContext(EditingContext);
        const { row, column: colInstance, getValue } = props;
        const rowEditing = isRowEditing(row);
        const cellEditing = isCellEditing(row, colInstance.id);

        const key = column.accessorKey;
        if ((rowEditing || cellEditing) && key && canEdit(row, column)) {
          return (
            <Suspense fallback={null}>
              <LazyEditCell
                {...props}
                value={
                  Object.prototype.hasOwnProperty.call(editingData, key)
                    ? editingData[key]
                    : getValue()
                }
                validation={column.validation}
                showValidation={showValidation}
                onChange={(value: unknown) => {
                  setEditingData((prev) => ({
                    ...prev,
                    [key]: value,
                  }));
                }}
                onSave={() => {
                  save(row);
                }}
                onCancel={() => {
                  cancel();
                }}
                cellType={column.cellType}
              />
            </Suspense>
          );
        }

        if (column.cellType === 'action') {
          const actionProps = {
            ...props,
            isEditing: rowEditing,
            onSave: () => {
              save(row);
            },
            onCancel: () => {
              cancel();
            },
          };

          if (originalCell) {
            return flexRender(originalCell, actionProps);
          }

          return renderBuiltInActionCell(actionProps);
        }

        if (originalCell) {
          return flexRender(originalCell, props);
        }

        const builtInCell = renderBuiltInCell(column.cellType, props);
        if (builtInCell !== undefined) {
          return builtInCell;
        }

        const rawValue = getValue();
        return rawValue == null ? null : String(rawValue);
      };

      return column;
    });
  }, [columns, EditingContext]);
}
