import { createContext, useContext, type ReactNode } from 'react';
import type { TanTableApiRef } from '../../../types/core';

const TanTableApiContext = createContext<TanTableApiRef<unknown> | null>(null);

interface TanTableApiProviderProps<TData> {
  value: TanTableApiRef<TData> | null;
  children: ReactNode;
}

export function TanTableApiProvider<TData>({
  value,
  children,
}: TanTableApiProviderProps<TData>): React.ReactElement {
  return (
    <TanTableApiContext.Provider value={value as TanTableApiRef<unknown> | null}>
      {children}
    </TanTableApiContext.Provider>
  );
}

export function useTanTableApi<TData>(): TanTableApiRef<TData> | null {
  return useContext(TanTableApiContext) as TanTableApiRef<TData> | null;
}
