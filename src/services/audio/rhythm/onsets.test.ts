import { describe, expect, it } from 'vitest';
import { OnsetDetector, evaluateRhythm, thresholdAfterCountIn } from './onsets';

/** Simula el nivel de la banda grave cada 15 ms: ruido de fondo y golpes que decaen. */
function levels(strums: number[], seconds: number, peakDb = -30, floorDb = -70) {
  const out: Array<{ t: number; db: number }> = [];
  for (let t = 0; t < seconds; t += 0.015) {
    let db = floorDb;
    for (const s of strums) if (t >= s) db = Math.max(db, peakDb - (t - s) * 40); // decae 40 dB/s
    out.push({ t, db });
  }
  return out;
}

describe('detector de rasgueos', () => {
  it('detecta cada rasgueo una sola vez', () => {
    const strums = [0.5, 1.5, 2.5, 3.5];
    const d = new OnsetDetector();
    const found = levels(strums, 4.2).map((l) => d.process(l.db, l.t)).filter((x): x is number => x !== null);
    expect(found).toHaveLength(4);
    found.forEach((f, i) => expect(Math.abs(f - strums[i]!)).toBeLessThan(0.02));
  });

  it('en silencio no detecta nada', () => {
    const d = new OnsetDetector();
    expect(levels([], 4).map((l) => d.process(l.db, l.t)).filter(Boolean)).toHaveLength(0);
  });

  it('el clic oído en la cuenta de entrada sube el umbral y deja de contar', () => {
    const threshold = thresholdAfterCountIn(-62, [-47, -45, -46, -48]);
    expect(threshold).toBe(-39);
    const d = new OnsetDetector({ thresholdDb: threshold });
    // Clics a -45 dB: ya no cuentan. Un rasgueo real a -30 dB, sí.
    const clicks = levels([0.5, 1.5, 2.5], 3, -45).map((l) => d.process(l.db, l.t)).filter(Boolean);
    expect(clicks).toHaveLength(0);
  });
});

describe('evaluación del ritmo', () => {
  const beats = [1, 2, 3, 4, 5, 6, 7, 8];

  it('rasgueos a tiempo (con retardo constante del micrófono) → todos aciertos', () => {
    const onsets = beats.map((b, i) => b + 0.09 + (i % 2 ? 0.03 : -0.03));
    const r = evaluateRhythm(beats, onsets);
    expect(r.hits.every(Boolean)).toBe(true);
    expect(r.extra).toBe(0);
    expect(r.latency).toBeGreaterThan(0.05);
  });

  it('pulsos sin rasgueo y golpes de más se cuentan', () => {
    const onsets = [1.08, 2.08, 3.6, 4.08, 6.08, 7.08, 8.08];
    const r = evaluateRhythm(beats, onsets);
    expect(r.hits.filter(Boolean)).toHaveLength(6); // faltan el 3 y el 5
    expect(r.hits[2]).toBe(false);
    expect(r.hits[4]).toBe(false);
    expect(r.extra).toBe(1); // el golpe a destiempo (3,6)
  });

  it('sin rasgueos → ningún acierto', () => {
    expect(evaluateRhythm(beats, []).hits.some(Boolean)).toBe(false);
  });
});
