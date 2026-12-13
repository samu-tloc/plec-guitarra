export function rms(buffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) sum += buffer[i]! * buffer[i]!;
  return Math.sqrt(sum / buffer.length);
}

export function peak(buffer: Float32Array): number {
  let p = 0;
  for (let i = 0; i < buffer.length; i++) {
    const v = Math.abs(buffer[i]!);
    if (v > p) p = v;
  }
  return p;
}

/** Nivel en dBFS (0 = máximo digital). Silencio digital → -100. */
export function toDb(value: number): number {
  return value <= 1e-5 ? -100 : 20 * Math.log10(value);
}

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round((p / 100) * (sorted.length - 1))));
  return sorted[idx]!;
}

export function median(values: number[]): number {
  return percentile(values, 50);
}
