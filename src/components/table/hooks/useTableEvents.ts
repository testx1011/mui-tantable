import { useCallback, useMemo, useRef } from 'react';
import type {
  TanTableEvent,
  TanTableEventApi,
  TanTableEventHandler,
  TanTableEventType,
} from '../../../types/core';

interface UseTableEventsOptions<TData> {
  onEvent?: TanTableEventHandler<TData>;
}

interface UseTableEventsReturn<TData> extends TanTableEventApi<TData> {}

export function useTableEvents<TData>({
  onEvent,
}: UseTableEventsOptions<TData>): UseTableEventsReturn<TData> {
  const allListenersRef = useRef<Set<TanTableEventHandler<TData>>>(new Set());
  const typedListenersRef = useRef<Map<TanTableEventType, Set<TanTableEventHandler<TData>>>>(
    new Map(),
  );

  const unsubscribe = useCallback((handler: TanTableEventHandler<TData>) => {
    allListenersRef.current.delete(handler);

    typedListenersRef.current.forEach((listeners) => {
      listeners.delete(handler);
    });
  }, []);

  const subscribe = useCallback(
    (handler: TanTableEventHandler<TData>) => {
      allListenersRef.current.add(handler);

      return () => {
        unsubscribe(handler);
      };
    },
    [unsubscribe],
  );

  const subscribeTo = useCallback(
    (type: TanTableEventType, handler: TanTableEventHandler<TData>) => {
      const existing = typedListenersRef.current.get(type);
      if (existing) {
        existing.add(handler);
      } else {
        typedListenersRef.current.set(type, new Set([handler]));
      }

      return () => {
        const listeners = typedListenersRef.current.get(type);
        listeners?.delete(handler);
      };
    },
    [],
  );

  const emit = useCallback(
    (event: TanTableEvent<TData>) => {
      onEvent?.(event);

      allListenersRef.current.forEach((listener) => {
        listener(event);
      });

      const listeners = typedListenersRef.current.get(event.type);
      listeners?.forEach((listener) => {
        listener(event);
      });
    },
    [onEvent],
  );

  return useMemo(
    () => ({
      emit,
      subscribe,
      subscribeTo,
      unsubscribe,
    }),
    [emit, subscribe, subscribeTo, unsubscribe],
  );
}
