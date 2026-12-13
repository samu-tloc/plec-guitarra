import { describe, expect, it } from 'vitest';
import { clampBpm, dueBeats, tapTempo } from './metronomeScheduler';

describe('planificador del metrónomo', () => {
  it('programa los pulsos de la ventana con el intervalo exacto', () => {
    const { beats } = dueBeats({ nextBeatTime: 0, nextIndex: 0 }, 0, 1.6, 120, 4);
    expect(beats.map((b) => b.time)).toEqual([0, 0.5, 1, 1.5]);
    expect(beats.map((b) => b.accent)).toEqual([true, false, false, false]);
  });
  it('continúa sin duplicar pulsos entre llamadas', () => {
    let state = { nextBeatTime: 0, nextIndex: 0 };
    const times: number[] = [];
    for (let t = 0; t < 3; t += 0.025) {
      const r = dueBeats(state, t, 0.1, 60, 4);
      state = r.state;
      times.push(...r.beats.map((b) => b.time));
    }
    expect(times).toEqual([0, 1, 2, 3]);
  });
  it('si la pestaña estuvo en pausa, salta sin amontonar clics', () => {
    const { beats } = dueBeats({ nextBeatTime: 0, nextIndex: 0 }, 10, 0.1, 60, 4);
    expect(beats.length).toBeLessThanOrEqual(1);
  });
  it('acentúa el primer pulso de cada compás de 3', () => {
    const { beats } = dueBeats({ nextBeatTime: 0, nextIndex: 0 }, 0, 3, 60, 3);
    expect(beats.map((b) => b.beatInBar)).toEqual([0, 1, 2]);
  });
  it('limita el tempo a 40–220', () => {
    expect(clampBpm(10)).toBe(40);
    expect(clampBpm(500)).toBe(220);
  });
  it('calcula el tempo por toques', () => {
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120);
    expect(tapTempo([0])).toBeNull();
  });
});
