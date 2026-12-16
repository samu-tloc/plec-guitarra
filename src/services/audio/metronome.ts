import { getAudioContext } from './audioContext';
import { clampBpm, dueBeats, type ScheduledBeat, type SchedulerState } from './metronomeScheduler';

export interface MetronomeOptions {
  bpm: number;
  beatsPerBar: number;
  volume: number;
  accentFirstBeat: boolean;
  /** Si es false, no suena (útil para sincronizar solo lo visual). */
  audible?: boolean;
  /**
   * «high»: clic muy agudo y corto (≈ 5 kHz). Se usa cuando la app escucha tus
   * rasgueos, porque queda fuera de la banda que analiza y no se confunde con la guitarra.
   */
  clickTone?: 'normal' | 'high';
}

export type BeatListener = (beat: ScheduledBeat) => void;

const LOOKAHEAD_S = 0.1;
const TICK_MS = 25;

/** Metrónomo sobre Web Audio. El sonido se programa en el reloj de audio; lo visual se avisa a su hora. */
export class Metronome {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private state: SchedulerState = { nextBeatTime: 0, nextIndex: 0 };
  private listeners = new Set<BeatListener>();
  private visualTimeouts: ReturnType<typeof setTimeout>[] = [];
  private extraScheduler: ((beat: ScheduledBeat, ctx: AudioContext) => void) | null = null;
  options: MetronomeOptions;

  constructor(options: Partial<MetronomeOptions> = {}) {
    this.options = { bpm: 60, beatsPerBar: 4, volume: 0.7, accentFirstBeat: true, audible: true, ...options };
  }

  get running() {
    return this.timer !== null;
  }

  set(options: Partial<MetronomeOptions>) {
    this.options = { ...this.options, ...options, bpm: clampBpm(options.bpm ?? this.options.bpm) };
  }

  onBeat(listener: BeatListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Permite a otros (p. ej. el reproductor de piezas) programar sonidos en cada pulso. */
  setBeatScheduler(fn: ((beat: ScheduledBeat, ctx: AudioContext) => void) | null) {
    this.extraScheduler = fn;
  }

  async start(startIndex = 0) {
    this.stop();
    this.ctx = await getAudioContext();
    this.state = { nextBeatTime: this.ctx.currentTime + 0.12, nextIndex: startIndex };
    this.tick();
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.visualTimeouts.forEach(clearTimeout);
    this.visualTimeouts = [];
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx) return;
    const { beats, state } = dueBeats(this.state, ctx.currentTime, LOOKAHEAD_S, this.options.bpm, this.options.beatsPerBar);
    this.state = state;
    for (const beat of beats) {
      if (this.options.audible) this.click(ctx, beat);
      this.extraScheduler?.(beat, ctx);
      const delay = Math.max(0, (beat.time - ctx.currentTime) * 1000);
      this.visualTimeouts.push(setTimeout(() => this.listeners.forEach((l) => l(beat)), delay));
      if (this.visualTimeouts.length > 64) this.visualTimeouts.splice(0, 32);
    }
  }

  private click(ctx: AudioContext, beat: ScheduledBeat) {
    const accent = beat.accent && this.options.accentFirstBeat;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const high = this.options.clickTone === 'high';
    osc.type = high ? 'sine' : 'triangle';
    osc.frequency.value = high ? (accent ? 5600 : 5000) : accent ? 1760 : 1175;
    const peakGain = Math.max(0.0001, this.options.volume * (accent ? 1 : 0.6));
    gain.gain.setValueAtTime(0.0001, beat.time);
    gain.gain.exponentialRampToValueAtTime(peakGain, beat.time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, beat.time + (high ? 0.025 : 0.05));
    osc.connect(gain).connect(ctx.destination);
    osc.start(beat.time);
    osc.stop(beat.time + 0.06);
  }
}
