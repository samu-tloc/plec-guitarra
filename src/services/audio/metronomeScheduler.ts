/**
 * Lógica pura del planificador del metrónomo ("lookahead scheduling").
 * Un temporizador ligero llama a `due` cada ~25 ms y programamos en el reloj
 * de audio (preciso) todos los pulsos que caen en los próximos 100 ms.
 */
export interface ScheduledBeat {
  /** Índice absoluto de pulso desde el inicio. */
  index: number;
  /** Pulso dentro del compás (0 = primero, acentuado). */
  beatInBar: number;
  time: number;
  accent: boolean;
}

export interface SchedulerState {
  nextBeatTime: number;
  nextIndex: number;
}

export function dueBeats(
  state: SchedulerState,
  currentTime: number,
  lookahead: number,
  bpm: number,
  beatsPerBar: number,
): { beats: ScheduledBeat[]; state: SchedulerState } {
  const beats: ScheduledBeat[] = [];
  let { nextBeatTime, nextIndex } = state;
  const spb = 60 / bpm;
  // Si nos hemos retrasado mucho (pestaña en segundo plano), saltamos sin amontonar clics.
  if (nextBeatTime < currentTime - spb) {
    const skip = Math.ceil((currentTime - nextBeatTime) / spb);
    nextBeatTime += skip * spb;
    nextIndex += skip;
  }
  while (nextBeatTime < currentTime + lookahead) {
    const beatInBar = ((nextIndex % beatsPerBar) + beatsPerBar) % beatsPerBar;
    beats.push({ index: nextIndex, beatInBar, time: nextBeatTime, accent: beatInBar === 0 });
    nextBeatTime += spb;
    nextIndex += 1;
  }
  return { beats, state: { nextBeatTime, nextIndex } };
}

export const MIN_BPM = 40;
export const MAX_BPM = 220;

export function clampBpm(bpm: number): number {
  return Math.round(Math.min(MAX_BPM, Math.max(MIN_BPM, bpm)));
}

/** Tempo a partir de los intervalos entre toques (tap tempo). */
export function tapTempo(tapTimesMs: number[]): number | null {
  const recent = tapTimesMs.slice(-6);
  if (recent.length < 2) return null;
  const intervals: number[] = [];
  for (let i = 1; i < recent.length; i++) intervals.push(recent[i]! - recent[i - 1]!);
  const valid = intervals.filter((x) => x > 200 && x < 2000);
  if (valid.length === 0) return null;
  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  return clampBpm(60000 / avg);
}
