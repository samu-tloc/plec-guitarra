import { nearestNote, type NearestNote } from '../../../domain/music/notes';
import { yin } from './yin';
import { median, peak, rms, toDb } from './signal';

/**
 * Estado de cada lectura. Nunca inventamos una nota: si la señal no da para
 * afirmarlo, el estado lo dice.
 */
export type ReadingState = 'silence' | 'clipping' | 'noise' | 'unsure' | 'pitch';

export interface Reading {
  state: ReadingState;
  levelDb: number;
  frequency: number | null;
  /** 0–1, periodicidad YIN. */
  confidence: number | null;
  note: NearestNote | null;
  /** Nota confirmada tras varias lecturas coherentes. */
  stable: NearestNote | null;
  time: number;
}

export interface TrackerConfig {
  a4: number;
  /** Ruido de fondo medido en calibración (dBFS). */
  noiseFloorDb: number | null;
  /** Margen sobre el ruido para considerar que hay señal. */
  signalMarginDb: number;
  /** Umbral mínimo absoluto de señal (dBFS). */
  minSignalDb: number;
  /** Confianza mínima para aceptar una nota. */
  minConfidence: number;
  /** Por debajo de esto la señal se considera ruido sin tono. */
  noiseConfidence: number;
  /** Lecturas coherentes necesarias para confirmar una nota. */
  stableFrames: number;
  /** Tolerancia de coherencia entre lecturas (cents). */
  stableToleranceCents: number;
  minFrequency: number;
  maxFrequency: number;
}

export const DEFAULT_TRACKER_CONFIG: TrackerConfig = {
  a4: 440,
  noiseFloorDb: null,
  signalMarginDb: 10,
  minSignalDb: -60,
  minConfidence: 0.8,
  noiseConfidence: 0.5,
  stableFrames: 3,
  stableToleranceCents: 40,
  minFrequency: 70, // por debajo del Mi grave (82,4 Hz) con margen para cuerdas desafinadas
  maxFrequency: 1400, // traste 22 de la 1.ª cuerda ≈ 1175 Hz
};

/**
 * Ajustes por modo de micrófono. Sin amplificador la guitarra eléctrica suena
 * muy bajo: se baja el umbral de señal y se acepta algo menos de periodicidad,
 * pero se siguen exigiendo varias lecturas coherentes antes de confirmar una nota.
 */
export const MIC_MODE_CONFIG: Record<'unplugged' | 'amp', Partial<TrackerConfig>> = {
  amp: { minSignalDb: DEFAULT_TRACKER_CONFIG.minSignalDb, signalMarginDb: DEFAULT_TRACKER_CONFIG.signalMarginDb, minConfidence: DEFAULT_TRACKER_CONFIG.minConfidence, noiseConfidence: DEFAULT_TRACKER_CONFIG.noiseConfidence, stableFrames: 3 },
  unplugged: { minSignalDb: -66, signalMarginDb: 6, minConfidence: 0.72, noiseConfidence: 0.45, stableFrames: 4 },
};

/** Ganancia digital antes del análisis (×). Sube la señal débil sin tocar el ajuste del sistema. */
export const MIC_MODE_GAIN: Record<'unplugged' | 'amp', number> = { amp: 1, unplugged: 6 };

export function signalThresholdDb(config: TrackerConfig): number {
  const fromNoise = config.noiseFloorDb === null ? -Infinity : config.noiseFloorDb + config.signalMarginDb;
  return Math.max(config.minSignalDb, fromNoise);
}

/** Convierte bloques de audio en lecturas con estado explícito y confirma notas estables. */
export class PitchTracker {
  private recent: number[] = [];
  config: TrackerConfig;

  constructor(config: Partial<TrackerConfig> = {}) {
    this.config = { ...DEFAULT_TRACKER_CONFIG, ...config };
  }

  update(config: Partial<TrackerConfig>) {
    this.config = { ...this.config, ...config };
    this.recent = [];
  }

  reset() {
    this.recent = [];
  }

  process(buffer: Float32Array, sampleRate: number, time = 0): Reading {
    const level = rms(buffer);
    const levelDb = toDb(level);
    const base: Reading = { state: 'silence', levelDb, frequency: null, confidence: null, note: null, stable: null, time };

    if (levelDb < signalThresholdDb(this.config)) {
      this.recent = [];
      return base;
    }
    if (peak(buffer) >= 0.99) {
      this.recent = [];
      return { ...base, state: 'clipping' };
    }
    const result = yin(buffer, sampleRate, {
      minFrequency: this.config.minFrequency,
      maxFrequency: this.config.maxFrequency,
    });
    if (!result || result.periodicity < this.config.noiseConfidence) {
      this.recent = [];
      return { ...base, state: 'noise', confidence: result?.periodicity ?? 0 };
    }
    const note = nearestNote(result.frequency, this.config.a4);
    if (result.periodicity < this.config.minConfidence) {
      this.recent = [];
      return { ...base, state: 'unsure', frequency: result.frequency, confidence: result.periodicity, note };
    }

    // Coherencia: las últimas N lecturas deben estar dentro de la tolerancia.
    this.recent.push(result.frequency);
    if (this.recent.length > this.config.stableFrames) this.recent.shift();
    let stable: NearestNote | null = null;
    if (this.recent.length === this.config.stableFrames) {
      const med = median(this.recent);
      const coherent = this.recent.every((f) => Math.abs(1200 * Math.log2(f / med)) <= this.config.stableToleranceCents);
      if (coherent) stable = nearestNote(med, this.config.a4);
    }
    return { ...base, state: 'pitch', frequency: result.frequency, confidence: result.periodicity, note, stable };
  }
}
