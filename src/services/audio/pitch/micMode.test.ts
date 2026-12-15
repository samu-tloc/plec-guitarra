import { describe, expect, it } from 'vitest';
import { MIC_MODE_CONFIG, MIC_MODE_GAIN, PitchTracker } from './tracker';
import { karplusStrong, mulberry32 } from '../synth';
import { rms, toDb } from './signal';

const SR = 48000;
const FRAME = 2048;

/** Simula una eléctrica sin amplificador captada por el micrófono del móvil: muy baja. */
function quietPluck(freq: number, targetDb: number) {
  const raw = karplusStrong({ sampleRate: SR, frequency: freq, seconds: 1, seed: 5, amplitude: 0.5 });
  const scale = 10 ** (targetDb / 20) / rms(raw.subarray(0, FRAME * 4));
  return raw.map((v) => v * scale);
}

function run(tracker: PitchTracker, signal: Float32Array, gain: number) {
  const states: string[] = [];
  let stable: number | null = null;
  for (let off = 0; off + FRAME <= SR * 0.4; off += 1440) {
    const block = signal.slice(off, off + FRAME).map((v) => v * gain);
    const r = tracker.process(block, SR);
    states.push(r.state);
    if (r.stable && stable === null) stable = r.stable.midi;
  }
  return { states, stable };
}

describe('modo de micrófono', () => {
  const pluck = quietPluck(110, -72); // La al aire (5.ª cuerda), unos -72 dBFS en bruto

  it('sin amplificador: detecta y confirma una cuerda muy suave', () => {
    const t = new PitchTracker(MIC_MODE_CONFIG.unplugged);
    const { stable } = run(t, pluck, MIC_MODE_GAIN.unplugged);
    expect(stable).toBe(45);
  });

  it('con amplificador: esa misma señal suave se considera silencio', () => {
    const t = new PitchTracker(MIC_MODE_CONFIG.amp);
    const { states, stable } = run(t, pluck, MIC_MODE_GAIN.amp);
    expect(stable).toBeNull();
    expect(states.every((s) => s === 'silence')).toBe(true);
  });

  it('sin amplificador: el ruido de la sala no se confirma como nota', () => {
    const r = mulberry32(9);
    const noise = new Float32Array(SR).map(() => (r() * 2 - 1) * 10 ** (-60 / 20));
    expect(toDb(rms(noise))).toBeLessThan(-60);
    const t = new PitchTracker(MIC_MODE_CONFIG.unplugged);
    const { stable } = run(t, noise, MIC_MODE_GAIN.unplugged);
    expect(stable).toBeNull();
  });
});
