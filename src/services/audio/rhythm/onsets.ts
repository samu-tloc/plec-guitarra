/**
 * Detección de rasgueos («ataques») y evaluación del ritmo frente al metrónomo.
 * Funciones puras para poder probarlas sin micrófono.
 *
 * Qué SÍ evalúa: si rasgueas cuando toca (en cada clic) y si añades golpes de más.
 * Qué NO evalúa todavía: qué acorde suena ni si alguna cuerda queda apagada.
 */

export interface OnsetConfig {
  /** Nivel mínimo (dBFS de la banda de ataque) para considerar un golpe. */
  thresholdDb: number;
  /** Subida mínima respecto al nivel reciente para contar como golpe nuevo. */
  riseDb: number;
  /** Tiempo mínimo entre dos golpes (s). Evita contar dos veces el mismo rasgueo. */
  refractory: number;
}

export const DEFAULT_ONSET_CONFIG: OnsetConfig = { thresholdDb: -62, riseDb: 6, refractory: 0.12 };

/** Detector por energía: un golpe es una subida brusca por encima del umbral. */
export class OnsetDetector {
  private history: Array<{ t: number; db: number }> = [];
  private lastOnset = -Infinity;
  config: OnsetConfig;

  constructor(config: Partial<OnsetConfig> = {}) {
    this.config = { ...DEFAULT_ONSET_CONFIG, ...config };
  }

  reset() {
    this.history = [];
    this.lastOnset = -Infinity;
  }

  /** Procesa un bloque (nivel en dB y su instante). Devuelve el instante del golpe o null. */
  process(levelDb: number, time: number): number | null {
    // Nivel de referencia: el mínimo de los últimos ~120 ms (antes de este bloque).
    this.history = this.history.filter((h) => time - h.t <= 0.12);
    const baseline = this.history.length ? Math.min(...this.history.map((h) => h.db)) : -100;
    this.history.push({ t: time, db: levelDb });
    if (levelDb < this.config.thresholdDb) return null;
    if (levelDb - baseline < this.config.riseDb) return null;
    if (time - this.lastOnset < this.config.refractory) return null;
    this.lastOnset = time;
    return time;
  }
}

export interface RhythmResult {
  /** Un valor por pulso: ¿hubo rasgueo a tiempo? */
  hits: boolean[];
  /** Retardo medio estimado entre el clic y tu golpe tal como llega al micrófono (s). */
  latency: number;
  /** Golpes que no corresponden a ningún pulso. */
  extra: number;
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)]! : 0;
}

/**
 * Compara los golpes detectados con los pulsos. Primero estima el retardo
 * sistemático (altavoz → micrófono → análisis) con la mediana, y después
 * exige que cada golpe caiga cerca de su pulso ya compensado.
 */
export function evaluateRhythm(beatTimes: number[], onsetTimes: number[], tolerance = 0.12): RhythmResult {
  const nearest = (t: number) => beatTimes.reduce((best, b) => (Math.abs(t - b) < Math.abs(t - best) ? b : best), beatTimes[0] ?? 0);
  const deltas = onsetTimes.map((t) => t - nearest(t)).filter((d) => d > -0.15 && d < 0.35);
  const latency = Math.min(0.25, Math.max(0, median(deltas)));
  const used = new Set<number>();
  const hits = beatTimes.map((b) => {
    const idx = onsetTimes.findIndex((t, i) => !used.has(i) && Math.abs(t - latency - b) <= tolerance);
    if (idx < 0) return false;
    used.add(idx);
    return true;
  });
  return { hits, latency, extra: onsetTimes.length - used.size };
}

/**
 * Ajusta el umbral tras escuchar los clics de la cuenta de entrada (sin tocar):
 * si el micrófono oye el clic del propio móvil, el umbral sube por encima de él
 * para no confundir el clic con un rasgueo.
 */
export function thresholdAfterCountIn(base: number, clickPeaksDb: number[], marginDb = 6): number {
  if (clickPeaksDb.length === 0) return base;
  return Math.max(base, Math.max(...clickPeaksDb) + marginDb);
}
