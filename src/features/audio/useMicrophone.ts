import { useCallback, useEffect, useState } from 'react';
import { useLatest } from '../../utils/useLatest';
import { microphone, type MicStatus } from '../../services/audio/microphone';
import type { Reading } from '../../services/audio/pitch/tracker';
import { signalThresholdDb } from '../../services/audio/pitch/tracker';
import { useAppStore } from '../../app/providers/AppStore';

/**
 * Hook para usar el micrófono compartido. Al desmontar la pantalla se cierra
 * el micrófono (el indicador del navegador se apaga).
 */
export function useMicrophone(onReading?: (r: Reading) => void) {
  const { settings } = useAppStore();
  const [status, setStatus] = useState<MicStatus>(microphone.status);
  const [reading, setReading] = useState<Reading | null>(null);
  const [noiseFloorDb, setNoiseFloorDb] = useState<number | null>(microphone.tracker.config.noiseFloorDb);
  const [calibrating, setCalibrating] = useState(false);
  const cb = useLatest(onReading);

  useEffect(() => microphone.onStatus(setStatus), []);
  useEffect(() => {
    microphone.configure({ a4: settings.a4Frequency });
  }, [settings.a4Frequency]);

  useEffect(() => {
    let lastUi = 0;
    const off = microphone.onReading((r) => {
      cb.current?.(r);
      const now = performance.now();
      if (now - lastUi > 60) {
        lastUi = now;
        setReading(r);
      }
    });
    return () => {
      off();
      microphone.stop();
    };
  }, [cb]);

  const start = useCallback(() => microphone.start(), []);
  const stop = useCallback(() => {
    microphone.stop();
    setReading(null);
  }, []);
  const calibrate = useCallback(async () => {
    setCalibrating(true);
    try {
      const floor = await microphone.calibrateNoise(2000);
      setNoiseFloorDb(floor);
      return floor;
    } finally {
      setCalibrating(false);
    }
  }, []);

  return {
    status,
    reading,
    listening: status.permission === 'granted',
    start,
    stop,
    calibrate,
    calibrating,
    noiseFloorDb,
    thresholdDb: signalThresholdDb(microphone.tracker.config),
  };
}
