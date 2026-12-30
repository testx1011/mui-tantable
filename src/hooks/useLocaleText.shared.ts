import { createContext, createElement, useContext, useMemo } from 'react';
import type { TanTableLocaleText } from '../types/localeText';
import { TANTABLE_DEFAULT_LOCALE_TEXT } from '../locales/enUS';

const LocaleTextContext = createContext<TanTableLocaleText>(TANTABLE_DEFAULT_LOCALE_TEXT);

export interface LocaleTextProviderProps {
  localeText?: Partial<TanTableLocaleText>;
  children: React.ReactNode;
}

export function LocaleTextProvider({
  localeText,
  children,
}: LocaleTextProviderProps): React.ReactElement {
  const merged = useMemo<TanTableLocaleText>(
    () =>
      localeText
        ? { ...TANTABLE_DEFAULT_LOCALE_TEXT, ...localeText }
        : TANTABLE_DEFAULT_LOCALE_TEXT,
    [localeText],
  );

  return createElement(LocaleTextContext.Provider, { value: merged }, children);
}

/**
 * Returns the full resolved locale text object.
 * Must be used within a `<LocaleTextProvider>` (provided by `<TanTable>`).
 */
export function useLocaleText(): TanTableLocaleText {
  return useContext(LocaleTextContext);
}
