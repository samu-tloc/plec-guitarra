import { useLayoutEffect, useRef } from 'react';

/** Referencia que siempre apunta al último valor (para usarlo en callbacks sin re-suscribirse). */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
