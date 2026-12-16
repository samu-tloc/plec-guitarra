import { useCallback, useEffect, useRef, useState } from 'react';
import { microphone } from '../../services/audio/microphone';
import { OnsetDetector, evaluateRhythm, thresholdAfterCountIn, type RhythmResult } from '../../services/audio/rhythm/onsets';
import type { Metronome } from '../../services/audio/metronome';

/** Umbral de partida según el modo del micrófono (tras la ganancia del modo). */
const BASE_THRESHOLD_DB = -62;

/**
 * Escucha los rasgueos durante un ejercicio con metrónomo (Beta).
 * - Durante la cuenta de entrada no hay que tocar: se mide cuánto se oye el clic
 *   del propio móvil y el umbral se sube por encima.
 * - Después se apuntan los golpes y, al terminar, se comparan con los pulsos.
 * No graba audio: solo usa el nivel de la banda de ataque en cada instante.
 */
export function useStrumListener({ metronome, enabled, countIn, totalBeats }: { metronome: Metronome; enabled: boolean; countIn: number; totalBeats: number }) {
  const detector = useRef(new OnsetDetector());
  const onsets = useRef<number[]>([]);
  const beats = useRef<number[]>([]);
  const countInPeak = useRef(-100);
  const countInClicks = useRef<number[]>([]);
  const phase = useRef<'idle' | 'count_in' | 'playing'>('idle');
  const [heard, setHeard] = useState(0);
  const [flash, setFlash] = useState(0);
  const [result, setResult] = useState<RhythmResult | null>(null);
  const [clickTooLoud, setClickTooLoud] = useState(false);

  const reset = useCallback(() => {
    detector.current = new OnsetDetector({ thresholdDb: BASE_THRESHOLD_DB });
    onsets.current = [];
    beats.current = [];
    countInPeak.current = -100;
    countInClicks.current = [];
    phase.current = 'count_in';
    setHeard(0);
    setResult(null);
    setClickTooLoud(false);
  }, []);

  // Pulsos de la pieza (en el reloj de audio) y cambio de fase al acabar la cuenta.
  useEffect(
    () =>
      metronome.onBeat((b) => {
        if (!enabled || phase.current === 'idle') return;
        if (b.index < countIn) countInClicks.current.push(b.time);
        if (b.index === countIn && phase.current === 'count_in') {
          const threshold = thresholdAfterCountIn(BASE_THRESHOLD_DB, countInPeak.current > -100 ? [countInPeak.current] : []);
          detector.current = new OnsetDetector({ thresholdDb: threshold });
          setClickTooLoud(threshold > -30);
          phase.current = 'playing';
        }
        if (b.index >= countIn && b.index < countIn + totalBeats) beats.current.push(b.time);
      }),
    [metronome, enabled, countIn, totalBeats],
  );

  useEffect(() => {
    if (!enabled) return;
    return microphone.onLevel((db, t) => {
      if (phase.current === 'count_in') {
        // Solo cuenta lo que suena justo en cada clic: así medimos el clic, no otros ruidos.
        if (countInClicks.current.some((c) => t >= c - 0.02 && t <= c + 0.1)) countInPeak.current = Math.max(countInPeak.current, db);
        return;
      }
      if (phase.current !== 'playing') return;
      const onset = detector.current.process(db, t);
      if (onset !== null) {
        onsets.current.push(onset);
        setHeard((n) => n + 1);
        setFlash((n) => n + 1);
      }
    });
  }, [enabled]);

  /** Al terminar: compara golpes y pulsos. */
  const finish = useCallback(() => {
    if (phase.current !== 'playing') {
      phase.current = 'idle';
      return null;
    }
    phase.current = 'idle';
    const r = evaluateRhythm(beats.current, onsets.current);
    setResult(r);
    return r;
  }, []);

  const cancel = useCallback(() => {
    phase.current = 'idle';
  }, []);

  return { reset, finish, cancel, heard, flash, result, clickTooLoud };
}
