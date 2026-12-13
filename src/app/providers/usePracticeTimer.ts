import { useEffect } from 'react';
import { useLatest } from '../../utils/useLatest';
import { useAppStore } from './AppStore';
import type { PracticeKind } from '../../types/models';

/**
 * Cuenta el tiempo de práctica activa mientras `active` sea true y la pestaña esté visible.
 * Lo guarda cada 15 s y al terminar, para que cuente en el objetivo diario y en la racha.
 */
export function usePracticeTimer(active: boolean, kind: PracticeKind, refId?: string) {
  const { addPractice } = useAppStore();
  const addRef = useLatest(addPractice);

  useEffect(() => {
    if (!active) return;
    let pending = 0;
    let last = performance.now();
    const startedAt = new Date();
    const flush = () => {
      if (pending >= 1) {
        const s = Math.floor(pending);
        pending -= s;
        void addRef.current(kind, s, refId, startedAt);
      }
    };
    const tick = setInterval(() => {
      const t = performance.now();
      if (document.visibilityState === 'visible') pending += Math.min(5, (t - last) / 1000);
      last = t;
      if (pending >= 15) flush();
    }, 1000);
    return () => {
      clearInterval(tick);
      const t = performance.now();
      if (document.visibilityState === 'visible') pending += Math.min(5, (t - last) / 1000);
      flush();
    };
  }, [active, kind, refId, addRef]);
}
