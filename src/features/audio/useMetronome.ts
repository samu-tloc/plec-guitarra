import { useCallback, useEffect, useState } from 'react';
import { Metronome, type MetronomeOptions } from '../../services/audio/metronome';
import type { ScheduledBeat } from '../../services/audio/metronomeScheduler';

/** Metrónomo propio de cada pantalla; se detiene al salir. */
export function useMetronome(initial: Partial<MetronomeOptions>) {
  const [metronome] = useState(() => new Metronome(initial));
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState<ScheduledBeat | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const off = metronome.onBeat(setBeat);
    return () => {
      off();
      metronome.stop();
    };
  }, [metronome]);

  const start = useCallback(async (startIndex = 0) => {
    try {
      setError(null);
      await metronome.start(startIndex);
      setRunning(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [metronome]);

  const stop = useCallback(() => {
    metronome.stop();
    setRunning(false);
    setBeat(null);
  }, [metronome]);

  const set = useCallback((o: Partial<MetronomeOptions>) => metronome.set(o), [metronome]);

  return { metronome, running, beat, start, stop, set, error };
}
