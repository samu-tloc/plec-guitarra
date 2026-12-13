import { describe, expect, it } from 'vitest';
import { yin } from './yin';
import { PitchTracker } from './tracker';
import { karplusStrong, mulberry32 } from '../synth';
import { STANDARD_TUNING } from '../../../domain/music/tuning';
import { midiToFrequency } from '../../../domain/music/notes';

const SR = 48000;
const FRAME = 2048;

function sine(freq: number, n = FRAME, amp = 0.5) {
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = amp * Math.sin((2 * Math.PI * freq * i) / SR);
  return b;
}

function addNoise(buf: Float32Array, amp: number, seed = 3) {
  const r = mulberry32(seed);
  return buf.map((v) => v + (r() * 2 - 1) * amp);
}

const cents = (a: number, b: number) => 1200 * Math.log2(a / b);

describe('yin', () => {
  it('detecta un seno de 440 Hz con error < 1 cent', () => {
    const r = yin(sine(440), SR)!;
    expect(Math.abs(cents(r.frequency, 440))).toBeLessThan(1);
    expect(r.periodicity).toBeGreaterThan(0.95);
  });

  it('detecta el Mi grave (82,4 Hz)', () => {
    const r = yin(sine(82.41), SR)!;
    expect(Math.abs(cents(r.frequency, 82.41))).toBeLessThan(2);
  });

  it('da periodicidad baja con ruido blanco', () => {
    const noise = addNoise(new Float32Array(FRAME), 0.3);
    const r = yin(noise, SR);
    expect(r === null || r.periodicity < 0.6).toBe(true);
  });

  for (const s of STANDARD_TUNING) {
    it(`reconoce la cuerda ${s.number} (${s.nameEs}) en una cuerda pulsada sintética con ruido`, () => {
      const f = midiToFrequency(s.midi);
      const pluck = addNoise(karplusStrong({ sampleRate: SR, frequency: f, seconds: 1, seed: s.number }), 0.01);
      // Analizamos varios bloques tras el ataque, como haría el micrófono.
      for (const start of [4800, 9600, 19200]) {
        const r = yin(pluck.subarray(start, start + FRAME), SR)!;
        expect(Math.abs(cents(r.frequency, f))).toBeLessThan(5);
      }
    });
  }
});

describe('PitchTracker', () => {
  it('informa de silencio por debajo del umbral', () => {
    const t = new PitchTracker();
    expect(t.process(sine(440, FRAME, 0.0005), SR).state).toBe('silence');
  });

  it('informa de saturación', () => {
    const t = new PitchTracker();
    const b = sine(440, FRAME, 1.2).map((v) => Math.max(-1, Math.min(1, v)));
    expect(t.process(b, SR).state).toBe('clipping');
  });

  it('informa de ruido cuando no hay tono', () => {
    const t = new PitchTracker();
    expect(t.process(addNoise(new Float32Array(FRAME), 0.3), SR).state).toBe('noise');
  });

  it('solo confirma la nota tras varias lecturas coherentes', () => {
    const t = new PitchTracker({ stableFrames: 3 });
    const b = sine(110);
    expect(t.process(b, SR).stable).toBeNull();
    expect(t.process(b, SR).stable).toBeNull();
    const third = t.process(b, SR);
    expect(third.stable?.nameIntl).toBe('A');
    expect(third.stable?.octave).toBe(2);
  });

  it('respeta el umbral de ruido calibrado', () => {
    const t = new PitchTracker({ noiseFloorDb: -20 });
    expect(t.process(sine(440, FRAME, 0.05), SR).state).toBe('silence');
  });
});
