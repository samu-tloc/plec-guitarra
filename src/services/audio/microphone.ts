import { getAudioContext } from './audioContext';
import { PitchTracker, type Reading, type TrackerConfig } from './pitch/tracker';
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

  configure(config: Partial<TrackerConfig>) {
    this.tracker.update(config);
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
      this.source.connect(this.analyser); // no se conecta a los altavoces: no hay realimentación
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
      this.timer = setInterval(() => this.poll(ctx), POLL_MS);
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

  private cleanup() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.source?.disconnect();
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
    this.tracker.update({ noiseFloorDb: floor });
    return floor;
  }
}

/** Instancia compartida: un único micrófono abierto en toda la app. */
export const microphone = new MicrophoneService();
