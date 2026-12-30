import type { TanTableLocaleText } from '../types/localeText';

/**
 * Wraps a locale text object into a structure compatible with MUI's
 * `createTheme()` so consumers can deep-merge TanTable translations
 * together with their MUI theme.
 *
 * @example
 * ```ts
 * import { createTheme } from '@mui/material/styles';
 * import { esES } from 'mui-tantable/locales';
 * import { getTanTableLocalization } from 'mui-tantable/locales';
 *
 * const theme = createTheme({}, getTanTableLocalization(esES));
 * ```
 */
export function getTanTableLocalization(translations: Partial<TanTableLocaleText>): {
  components: { MuiTanTable: { defaultProps: { localeText: Partial<TanTableLocaleText> } } };
} {
  return {
    components: {
      MuiTanTable: {
        defaultProps: {
          localeText: translations,
        },
      },
    },
  };
}
