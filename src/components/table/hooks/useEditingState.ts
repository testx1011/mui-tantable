import { useState, useCallback } from 'react';
import type { Row } from '@tanstack/react-table';
import { useEditHistory } from './useEditHistory';
import type { ColumnValidation, TanTableColumnDef } from '../../../types/columns';

const regexCache = new Map<string, RegExp>();

function getRegex(pattern: string): RegExp {
  let regex = regexCache.get(pattern);
  if (!regex) {
    regex = new RegExp(pattern);
    regexCache.set(pattern, regex);
  }
  return regex;
}

export function validateValue(value: unknown, validation?: ColumnValidation): string | null {
  if (!validation?.rules) return null;

  for (const rule of validation.rules) {
    switch (rule.type) {
      case 'required':
        if (value === null || value === undefined || value === '') {
          return rule.message || 'This field is required';
        }
        break;
      case 'min':
        if (typeof value === 'number' && value < (rule.value as number)) {
          return rule.message || `Minimum value is ${rule.value}`;
        }
        if (typeof value === 'string' && value.length < (rule.value as number)) {
          return rule.message || `Minimum length is ${rule.value}`;
        }
        break;
      case 'max':
        if (typeof value === 'number' && value > (rule.value as number)) {
          return rule.message || `Maximum value is ${rule.value}`;
        }
        if (typeof value === 'string' && value.length > (rule.value as number)) {
          return rule.message || `Maximum length is ${rule.value}`;
        }
        break;
      case 'pattern':
        if (typeof value === 'string' && rule.pattern) {
          if (!getRegex(rule.pattern).test(value)) {
            return rule.message || 'Invalid format';
          }
        }
        break;
      case 'custom':
        if (rule.validator) {
          const result = rule.validator(value);
          if (result !== true) {
            return typeof result === 'string' ? result : rule.message || 'Invalid value';
          }
        }
        break;
    }
  }

  return null;
}

export function canEdit<TData>(row: Row<TData>, column: TanTableColumnDef<TData>): boolean {
  return (
    !!column.accessorKey &&
    column.cellType !== 'action' &&
    (typeof column.editable === 'function' ? column.editable(row) : column.editable !== false)
  );
}

interface UseEditingStateProps<TData> {
  editMode: 'cell' | 'row';
  onEditingRowSave?: (row: TData) => Promise<void> | void;
  onEditingRowCancel?: () => void;
}

/**
 * Manages editing-related state for the table: which row/cell is being edited
 * and the draft values. Consumers can call helpers to start/cancel/save edits
 * and `useEnhancedColumns` will consult `isCellEditing`/`isRowEditing`.
 * Includes undo/redo functionality for edit operations via `useEditHistory`.
 */
export function useEditingState<TData>({
  editMode,
  onEditingRowSave,
  onEditingRowCancel,
}: UseEditingStateProps<TData>): {
  editingRowId: string | null;
  editingCellId: string | null;
  editingData: Partial<TData>;
  setEditingData: React.Dispatch<React.SetStateAction<Partial<TData>>>;
  isRowEditing: (row: Row<TData>) => boolean;
  isCellEditing: (row: Row<TData>, colId: string) => boolean;
  startRowEdit: (row: Row<TData>) => void;
  startCellEdit: (row: Row<TData>, colId: string) => void;
  save: (row: Row<TData>) => void;
  validate: (row: Row<TData>) => boolean;
  showValidation: boolean;
  cancel: () => void;
  isEditing: () => boolean;
  canUndo: () => boolean;
  canRedo: () => boolean;
  undo: () => void;
  redo: () => void;
} {
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editingCellId, setEditingCellId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<Partial<TData>>({});
  const [showValidation, setShowValidation] = useState(false);

  const { addHistoryEntry, canUndo, canRedo, undo, redo } = useEditHistory<TData>(onEditingRowSave);

  const isRowEditing = useCallback(
    (row: Row<TData>) => editMode === 'row' && editingRowId === row.id,
    [editMode, editingRowId],
  );

  const isCellEditing = useCallback(
    (row: Row<TData>, colId: string) =>
      editMode === 'cell' && editingCellId === `${row.id}_${colId}`,
    [editMode, editingCellId],
  );

  const startRowEdit = useCallback((row: Row<TData>) => {
    setShowValidation(false);
    setEditingRowId(row.id);
    setEditingCellId(null);
    setEditingData({});
  }, []);

  const startCellEdit = useCallback((row: Row<TData>, colId: string) => {
    setShowValidation(false);
    setEditingCellId(`${row.id}_${colId}`);
    setEditingRowId(null);
    setEditingData({});
  }, []);

  function validate(row: Row<TData>) {
    const valid = row.getVisibleCells().every((cell) => {
      const column = cell.column.columnDef as TanTableColumnDef<TData>;
      const key = column.accessorKey;
      if (!key || !column.validation || !canEdit(row, column)) return true;
      if (!isRowEditing(row) && !isCellEditing(row, cell.column.id)) return true;
      const value = Object.prototype.hasOwnProperty.call(editingData, key)
        ? editingData[key]
        : cell.getValue();
      return validateValue(value, column.validation) === null;
    });
    setShowValidation(!valid);
    return valid;
  }

  const save = useCallback(
    (row: Row<TData>) => {
      const merged = { ...row.original, ...editingData } as TData;

      if (Object.keys(editingData).length > 0) {
        addHistoryEntry({
          rowId: row.id,
          previousData: row.original,
          newData: merged,
          timestamp: Date.now(),
        });
      }

      onEditingRowSave?.(merged);
      setEditingRowId(null);
      setEditingCellId(null);
      setEditingData({});
    },
    [editingData, addHistoryEntry, onEditingRowSave],
  );

  const cancel = useCallback(() => {
    setEditingRowId(null);
    setEditingCellId(null);
    setEditingData({});
    onEditingRowCancel?.();
  }, [onEditingRowCancel]);

  const isEditing = useCallback(
    () => editingRowId !== null || editingCellId !== null,
    [editingRowId, editingCellId],
  );

  return {
    editingRowId,
    editingCellId,
    editingData,
    setEditingData,
    isRowEditing,
    isCellEditing,
    startRowEdit,
    startCellEdit,
    save,
    validate,
    showValidation,
    cancel,
    isEditing,
    canUndo,
    canRedo,
    undo,
    redo,
  };
}
