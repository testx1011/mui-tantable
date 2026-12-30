import React, { useState, useCallback, useMemo } from 'react';
import type { CellRendererProps, ColumnValidation } from '../types/columns';
import type { CellType } from '../types/cells';
import { validateValue } from './table/hooks/useEditingState';

import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

interface EditCellProps<TData> extends CellRendererProps<TData> {
  value: unknown;
  onChange: (value: unknown) => void;
  onSave?: () => void;
  onCancel?: () => void;
  cellType?: CellType;
  validation?: ColumnValidation;
  showValidation?: boolean;
}

export function EditCell<TData>({
  value,
  onChange,
  onSave,
  onCancel,
  cellType = 'text',
  validation,
  showValidation,
}: EditCellProps<TData>): React.ReactElement {
  const [error, setError] = useState<string | null>(null);

  const handleChange = useCallback(
    (newValue: unknown) => {
      onChange(newValue);

      setError(validation?.validateOnChange ? validateValue(newValue, validation) : null);
    },
    [onChange, validation],
  );

  const handleBlur = useCallback(() => {
    if (validation?.rules && validation.validateOnBlur !== false) {
      const validationError = validateValue(value, validation);
      setError(validationError);
    }
  }, [value, validation]);

  const handleSave = useCallback(() => {
    if (showValidation === undefined && validation?.rules) {
      const validationError = validateValue(value, validation);
      if (validationError) {
        setError(validationError);
        return;
      }
    }
    onSave?.();
  }, [value, validation, showValidation, onSave]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel?.();
    }
  };

  const showError = showValidation ? validateValue(value, validation) : error;

  const dateValue = useMemo(() => {
    if (cellType !== 'date') return '';
    return value instanceof Date
      ? value.toISOString().split('T')[0]
      : typeof value === 'string' && value
        ? new Date(value).toISOString().split('T')[0]
        : '';
  }, [cellType, value]);

  const handleDateChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleChange(e.target.value ? new Date(e.target.value) : null);
    },
    [handleChange],
  );

  const renderInput = () => {
    switch (cellType) {
      case 'boolean':
        return (
          <Checkbox
            checked={!!value}
            onChange={(e) => handleChange(e.target.checked)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            size="small"
          />
        );

      case 'date':
        return (
          <TextField
            type="date"
            value={dateValue}
            onChange={handleDateChange}
            size="small"
            variant="standard"
            fullWidth
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            error={!!showError}
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />
        );

      case 'number':
        return (
          <TextField
            type="number"
            value={value ?? ''}
            onChange={(e) => handleChange(e.target.value === '' ? null : Number(e.target.value))}
            size="small"
            variant="standard"
            fullWidth
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            error={!!showError}
          />
        );

      default:
        return (
          <TextField
            value={value ?? ''}
            onChange={(e) => handleChange(e.target.value)}
            size="small"
            variant="standard"
            fullWidth
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            error={!!showError}
          />
        );
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      {renderInput()}
      {showError && (
        <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
          {showError}
        </Typography>
      )}
    </Box>
  );
}
