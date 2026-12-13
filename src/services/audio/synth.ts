/**
 * Síntesis de una cuerda pulsada (Karplus-Strong). Se usa para los sonidos de
 * referencia y para generar señales de prueba. Es una aproximación, no una grabación.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PluckOptions {
  sampleRate: number;
  frequency: number;
  seconds: number;
  /** 0–1: cuánto dura la vibración (más alto = más sustain). */
  decay?: number;
  /** Brillo inicial (0–1): más alto = más armónicos. */
  brightness?: number;
  seed?: number;
  amplitude?: number;
}

export function karplusStrong(o: PluckOptions): Float32Array {
  const rand = mulberry32(o.seed ?? 1);
  const n = Math.floor(o.sampleRate * o.seconds);
  const out = new Float32Array(n);
  // Promediar la muestra actual con la siguiente acorta el bucle medio muestreo:
  // lo compensamos y el filtro pasa-todo ajusta la fracción restante.
  const period = o.sampleRate / o.frequency + 0.5;
  const delay = Math.max(2, Math.floor(period - 0.1));
  const frac = period - delay;
  const allpassC = (1 - frac) / (1 + frac);
  const line = new Float32Array(delay);
  const brightness = o.brightness ?? 0.6;
  let prev = 0;
  for (let i = 0; i < delay; i++) {
    const noise = rand() * 2 - 1;
    prev = brightness * noise + (1 - brightness) * prev; // ruido filtrado = ataque más suave
    line[i] = prev;
  }
  const decay = o.decay ?? 0.996;
  let idx = 0;
  let apX = 0;
  let apY = 0;
  for (let i = 0; i < n; i++) {
    const cur = line[idx]!;
    const next = line[(idx + 1) % delay]!;
    const lp = decay * 0.5 * (cur + next);
    const y = allpassC * lp + apX - allpassC * apY;
    apX = lp;
    apY = y;
    line[idx] = y;
    out[i] = cur;
    idx = (idx + 1) % delay;
  }
  const amp = o.amplitude ?? 0.5;
  let max = 0;
  for (let i = 0; i < n; i++) max = Math.max(max, Math.abs(out[i]!));
  if (max > 0) for (let i = 0; i < n; i++) out[i] = (out[i]! / max) * amp;
  return out;
}

/** Golpe percusivo corto (cuerdas apagadas): ruido filtrado con caída rápida. */
export function mutedStrum(sampleRate: number, seed = 7, amplitude = 0.4): Float32Array {
  const rand = mulberry32(seed);
  const n = Math.floor(sampleRate * 0.09);
  const out = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    lp = 0.75 * lp + 0.25 * (rand() * 2 - 1);
    out[i] = lp * amplitude * Math.exp(-i / (sampleRate * 0.02)) * 3;
  }
  return out;
}
