/**
 * Detector de frecuencia fundamental YIN (de Cheveigné y Kawahara, 2002).
 * Implementación propia, sin dependencias. Trabaja sobre un bloque de muestras
 * y devuelve la frecuencia estimada y una "periodicidad" (0–1) que usamos como confianza.
 */
export interface YinOptions {
  /** Umbral de la diferencia normalizada acumulada (más bajo = más exigente). */
  threshold?: number;
  minFrequency?: number;
  maxFrequency?: number;
}

export interface YinResult {
  frequency: number;
  /** 1 − d'(τ) en el mínimo elegido: cerca de 1 = señal muy periódica (nota limpia). */
  periodicity: number;
}

export function yin(buffer: Float32Array, sampleRate: number, options: YinOptions = {}): YinResult | null {
  const threshold = options.threshold ?? 0.15;
  const minF = options.minFrequency ?? 60;
  const maxF = options.maxFrequency ?? 1400;
  const half = Math.floor(buffer.length / 2);
  const tauMax = Math.min(half - 1, Math.floor(sampleRate / minF));
  const tauMin = Math.max(2, Math.floor(sampleRate / maxF));
  if (tauMax <= tauMin) return null;

  // Paso 2: función diferencia.
  const diff = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let i = 0; i < half; i++) {
      const d = buffer[i]! - buffer[i + tau]!;
      sum += d * d;
    }
    diff[tau] = sum;
  }

  // Paso 3: diferencia normalizada acumulada.
  const cmnd = new Float32Array(tauMax + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    running += diff[tau]!;
    cmnd[tau] = running === 0 ? 1 : (diff[tau]! * tau) / running;
  }

  // Paso 4: primer mínimo por debajo del umbral (evita errores de octava hacia abajo).
  let tauEstimate = -1;
  for (let tau = tauMin; tau <= tauMax; tau++) {
    if (cmnd[tau]! < threshold) {
      while (tau + 1 <= tauMax && cmnd[tau + 1]! < cmnd[tau]!) tau++;
      tauEstimate = tau;
      break;
    }
  }
  // Si nada cruza el umbral, tomamos el mínimo global y dejamos que la periodicidad baja lo delate.
  if (tauEstimate === -1) {
    let minVal = Infinity;
    for (let tau = tauMin; tau <= tauMax; tau++) {
      if (cmnd[tau]! < minVal) {
        minVal = cmnd[tau]!;
        tauEstimate = tau;
      }
    }
  }
  if (tauEstimate <= 0) return null;

  // Paso 5: interpolación parabólica para precisión sub-muestra.
  let betterTau = tauEstimate;
  if (tauEstimate > 1 && tauEstimate < tauMax) {
    const s0 = cmnd[tauEstimate - 1]!;
    const s1 = cmnd[tauEstimate]!;
    const s2 = cmnd[tauEstimate + 1]!;
    const denom = 2 * (2 * s1 - s2 - s0);
    if (denom !== 0) betterTau = tauEstimate + (s2 - s0) / denom;
  }
  const periodicity = Math.max(0, Math.min(1, 1 - cmnd[tauEstimate]!));
  return { frequency: sampleRate / betterTau, periodicity };
}
