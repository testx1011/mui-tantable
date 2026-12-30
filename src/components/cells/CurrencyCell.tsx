import { memo, useMemo } from 'react';
import type { CellRendererProps, CurrencyCellConfig } from '../../types';

import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

export const CurrencyCell = memo(function CurrencyCell<TData>({
  getValue,
  column,
}: CellRendererProps<TData> & {
  config?: CurrencyCellConfig;
}): React.ReactElement {
  const config = (column.columnDef as { cellConfig?: CurrencyCellConfig })?.cellConfig;
  const value = getValue();

  const {
    currency = 'USD',
    decimals = 2,
    locale = 'en-US',
    showCode = false,
    showPositiveSign = false,
    colorNegative = true,
    compact = false,
  } = config || {};

  const isEmpty = value == null || value === '';
  const numValue = isEmpty ? NaN : Number(value);
  const isInvalid = !isEmpty && isNaN(numValue);

  const compactFormatter = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        notation: 'compact',
        maximumFractionDigits: decimals,
      }),
    [locale, currency, decimals],
  );

  const standardFormatter = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        currencyDisplay: showCode ? 'code' : 'symbol',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        signDisplay: showPositiveSign ? 'exceptZero' : 'auto',
      }),
    [locale, currency, showCode, decimals, showPositiveSign],
  );

  if (isEmpty) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  if (isInvalid) {
    return (
      <Typography variant="body2" color="error">
        Invalid
      </Typography>
    );
  }

  const formatter = compact && Math.abs(numValue) >= 1000 ? compactFormatter : standardFormatter;
  const formatted = formatter.format(numValue);

  const textColor =
    colorNegative && numValue < 0
      ? 'error.main'
      : colorNegative && numValue > 0 && showPositiveSign
        ? 'success.main'
        : 'text.primary';

  return (
    <Box sx={{ textAlign: 'right', width: '100%' }}>
      <Typography variant="body2" color={textColor} sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {formatted}
      </Typography>
    </Box>
  );
});
