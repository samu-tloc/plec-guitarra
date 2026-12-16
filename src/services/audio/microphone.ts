import { getAudioContext } from './audioContext';
import { MIC_MODE_CONFIG, MIC_MODE_GAIN, PitchTracker, type Reading, type TrackerConfig } from './pitch/tracker';
import type { MicMode } from '../../types/models';
import { percentile, rms, toDb } from './pitch/signal';

export type MicPermission = 'unsupported' | 'insecure' | 'idle' | 'requesting' | 'granted' | 'denied' | 'no_device' | 'error';

export interface MicStatus {
  permission: MicPermission;
  errorMessage?: string;
  sampleRate?: number;
  estimatedLatencyMs?: number;
  deviceLabel?: string;
}

export type ReadingListener = (r: Reading) => void;
export type StatusListener = (s: MicStatus) => void;

/** Tamaño del bloque analizado. 2048 muestras ≈ 43 ms a 48 kHz: suficiente para el Mi grave. */
export const ANALYSIS_FRAME = 2048;
const POLL_MS = 30;
/** Ventana corta para detectar golpes (≈ 21 ms a 48 kHz). */
const ONSET_FRAME = 1024;
const ONSET_POLL_MS = 12;

/** Nivel de la banda de ataque (0,8–2 kHz) en un instante del reloj de audio. */
export type LevelListener = (levelDb: number, audioTime: number) => void;

export function isMicSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

/**
 * Captura del micrófono con permiso explícito y análisis 100 % local.
 * No graba ni guarda audio: cada bloque se analiza y se descarta.
 */
export class MicrophoneService {
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private gain: GainNode | null = null;
  private onsetAnalyser: AnalyserNode | null = null;
  private onsetTimer: ReturnType<typeof setInterval> | null = null;
  private onsetBuffer = new Float32Array(ONSET_FRAME);
  private levelListeners = new Set<LevelListener>();
  private inputLatency = 0;
  private filters: BiquadFilterNode[] = [];
  mode: MicMode = 'unplugged';
  private timer: ReturnType<typeof setInterval> | null = null;
  private buffer = new Float32Array(ANALYSIS_FRAME);
  private readingListeners = new Set<ReadingListener>();
  private statusListeners = new Set<StatusListener>();
  readonly tracker = new PitchTracker();
  status: MicStatus = { permission: 'idle' };

  constructor() {
    if (typeof window !== 'undefined' && !window.isSecureContext) this.status = { permission: 'insecure' };
    else if (!isMicSupported()) this.status = { permission: 'unsupported' };
  }

  onReading(l: ReadingListener) {
    this.readingListeners.add(l);
    return () => {
      this.readingListeners.delete(l);
    };
  }

  onStatus(l: StatusListener) {
    this.statusListeners.add(l);
    l(this.status);
    return () => {
      this.statusListeners.delete(l);
    };
  }

  private configListeners = new Set<() => void>();
  /** Cambia cada vez que cambia la configuración del analizador (para la interfaz). */
  configVersion = 0;

  subscribeConfig = (l: () => void) => {
    this.configListeners.add(l);
    return () => {
      this.configListeners.delete(l);
    };
  };

  private updateTracker(config: Partial<TrackerConfig>) {
    this.tracker.update(config);
    this.configVersion++;
    this.configListeners.forEach((l) => l());
  }

  configure(config: Partial<TrackerConfig>) {
    this.updateTracker(config);
  }

  /** Cambia la sensibilidad según cómo llega la guitarra (con o sin amplificador). */
  setMode(mode: MicMode) {
    const changed = mode !== this.mode;
    this.mode = mode;
    // El ruido medido depende de la ganancia: si cambia el modo, hay que volver a medirlo.
    this.updateTracker({ ...MIC_MODE_CONFIG[mode], ...(changed ? { noiseFloorDb: null } : {}) });
    if (this.gain) this.gain.gain.value = MIC_MODE_GAIN[mode];
  }

  private setStatus(s: MicStatus) {
    this.status = s;
    this.statusListeners.forEach((l) => l(s));
  }

  get active() {
    return this.stream !== null;
  }

  /** Solo se llama tras pulsar un botón: pide permiso y empieza a escuchar. */
  async start(): Promise<MicStatus> {
    if (this.stream) return this.status;
    if (this.status.permission === 'unsupported' || this.status.permission === 'insecure') return this.status;
    this.setStatus({ permission: 'requesting' });
    try {
      const ctx = await getAudioContext();
      // Sin cancelación de eco, supresión de ruido ni ganancia automática: deforman el sonido de la guitarra.
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        video: false,
      });
      this.source = ctx.createMediaStreamSource(this.stream);
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = ANALYSIS_FRAME;
      this.analyser.smoothingTimeConstant = 0;
      // Filtros: fuera el zumbido grave (< 60 Hz) y el siseo agudo, que no son de la guitarra.
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 60;
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 2500;
      this.filters = [highpass, lowpass];
      this.gain = ctx.createGain();
      this.gain.gain.value = MIC_MODE_GAIN[this.mode];
      // No se conecta a los altavoces: no hay realimentación.
      this.source.connect(highpass).connect(lowpass).connect(this.gain).connect(this.analyser);
      // Rama para detectar rasgueos: la banda 0,8–2 kHz, donde el golpe de púa destaca
      // y el acorde que sigue sonando pesa poco. El clic del metrónomo de práctica es
      // muy agudo (≈ 5 kHz) y queda fuera de esta banda.
      const hp1 = ctx.createBiquadFilter();
      hp1.type = 'highpass';
      hp1.frequency.value = 800;
      const hp2 = ctx.createBiquadFilter();
      hp2.type = 'highpass';
      hp2.frequency.value = 800;
      const lp1 = ctx.createBiquadFilter();
      lp1.type = 'lowpass';
      lp1.frequency.value = 2000;
      const lp2 = ctx.createBiquadFilter();
      lp2.type = 'lowpass';
      lp2.frequency.value = 2000;
      this.onsetAnalyser = ctx.createAnalyser();
      this.onsetAnalyser.fftSize = ONSET_FRAME;
      this.onsetAnalyser.smoothingTimeConstant = 0;
      this.gain.connect(hp1).connect(hp2).connect(lp1).connect(lp2).connect(this.onsetAnalyser);
      this.filters.push(hp1, hp2);
      this.filters.push(lp1, lp2);
      const track = this.stream.getAudioTracks()[0];
      const frameMs = (ANALYSIS_FRAME / ctx.sampleRate) * 1000;
      const settingsLatency = (track?.getSettings() as { latency?: number } | undefined)?.latency ?? 0;
      const latency = Math.round(frameMs + POLL_MS / 2 + (ctx.baseLatency ?? 0) * 1000 + settingsLatency * 1000);
      this.setStatus({
        permission: 'granted',
        sampleRate: ctx.sampleRate,
        estimatedLatencyMs: latency,
        deviceLabel: track?.label || undefined,
      });
      this.tracker.reset();
      this.inputLatency = (ctx.baseLatency ?? 0) + settingsLatency;
      this.timer = setInterval(() => this.poll(ctx), POLL_MS);
      this.onsetTimer = setInterval(() => this.pollLevel(ctx), ONSET_POLL_MS);
    } catch (err) {
      this.cleanup();
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') this.setStatus({ permission: 'denied' });
      else if (name === 'NotFoundError' || name === 'OverconstrainedError') this.setStatus({ permission: 'no_device' });
      else this.setStatus({ permission: 'error', errorMessage: (err as Error)?.message ?? String(err) });
    }
    return this.status;
  }

  stop() {
    this.cleanup();
    if (this.status.permission === 'granted') this.setStatus({ permission: 'idle' });
  }

  /** Escucha el nivel de la banda de ataque, para detectar rasgueos. */
  onLevel(l: LevelListener) {
    this.levelListeners.add(l);
    return () => {
      this.levelListeners.delete(l);
    };
  }

  private pollLevel(ctx: AudioContext) {
    if (!this.onsetAnalyser || this.levelListeners.size === 0) return;
    this.onsetAnalyser.getFloatTimeDomainData(this.onsetBuffer);
    const db = toDb(rms(this.onsetBuffer));
    // Instante aproximado del sonido: ahora, menos media ventana y el retardo de entrada.
    const t = ctx.currentTime - ONSET_FRAME / 2 / ctx.sampleRate - this.inputLatency;
    this.levelListeners.forEach((l) => l(db, t));
  }

  private cleanup() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.onsetTimer) clearInterval(this.onsetTimer);
    this.onsetTimer = null;
    this.onsetAnalyser = null;
    this.source?.disconnect();
    this.filters.forEach((f) => f.disconnect());
    this.gain?.disconnect();
    this.filters = [];
    this.gain = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.source = null;
    this.analyser = null;
  }

  private poll(ctx: AudioContext) {
    if (!this.analyser) return;
    this.analyser.getFloatTimeDomainData(this.buffer);
    const reading = this.tracker.process(this.buffer, ctx.sampleRate, ctx.currentTime);
    this.readingListeners.forEach((l) => l(reading));
  }

  /** Mide el ruido de la habitación durante `ms` en silencio y fija el umbral de señal. */
  async calibrateNoise(ms = 2000): Promise<number | null> {
    if (!this.analyser) return null;
    const levels: number[] = [];
    const buf = new Float32Array(ANALYSIS_FRAME);
    await new Promise<void>((resolve) => {
      const started = performance.now();
      const id = setInterval(() => {
        if (!this.analyser) {
          clearInterval(id);
          resolve();
          return;
        }
        this.analyser.getFloatTimeDomainData(buf);
        levels.push(toDb(rms(buf)));
        if (performance.now() - started >= ms) {
          clearInterval(id);
          resolve();
        }
      }, POLL_MS);
    });
    if (levels.length === 0) return null;
    const floor = percentile(levels, 90);
    this.updateTracker({ noiseFloorDb: floor });
    return floor;
  }
}

/** Instancia compartida: un único micrófono abierto en toda la app. */
export const microphone = new MicrophoneService();
microphone.setMode('unplugged');
