/**
 * Música de la app (no de las lecciones): marca sonora al entrar, base de fondo
 * suave y algún detalle de vez en cuando. Solo usa archivos reales listados en
 * public/sounds/sounds.json con su procedencia y licencia; si no hay ninguno, no suena nada.
 *
 * Reglas:
 * - Nunca suena en las pantallas de práctica (ni con micrófono ni con metrónomo).
 * - Se puede apagar en Ajustes.
 * - El navegador solo deja sonar audio tras un toque: la base empieza con el primer toque.
 */

export interface SoundEntry {
  file: string;
  title: string;
  /** De dónde sale: «Generado por Samuel con Suno (plan …)», «Grabación propia», URL de la biblioteca… */
  source: string;
  license: string;
}

export interface SoundManifest {
  jingle: SoundEntry | null;
  ambient: SoundEntry[];
  flourishes: SoundEntry[];
}

const EMPTY: SoundManifest = { jingle: null, ambient: [], flourishes: [] };

export function parseManifest(raw: unknown): SoundManifest {
  if (!raw || typeof raw !== 'object') return EMPTY;
  const r = raw as Record<string, unknown>;
  const valid = (e: unknown): e is SoundEntry => {
    if (!e || typeof e !== 'object') return false;
    const o = e as Record<string, unknown>;
    // Sin procedencia y licencia no se usa: los derechos tienen que constar.
    return ['file', 'title', 'source', 'license'].every((k) => typeof o[k] === 'string' && (o[k] as string).trim() !== '');
  };
  return {
    jingle: valid(r.jingle) ? r.jingle : null,
    ambient: Array.isArray(r.ambient) ? r.ambient.filter(valid) : [],
    flourishes: Array.isArray(r.flourishes) ? r.flourishes.filter(valid) : [],
  };
}

/** Segundos hasta el próximo detalle sonoro: entre 70 y 160 s, para que no canse. */
export function nextFlourishDelay(random = Math.random): number {
  return 70 + random() * 90;
}

/**
 * Tramo audible de una pista para repetirla sin hueco: los mp3 traen silencio de relleno
 * al principio y al final, y con un bucle normal se oye un corte.
 */
export function loopBounds(samples: Float32Array, sampleRate: number, threshold = 1e-3): { start: number; end: number } {
  let first = 0;
  while (first < samples.length && Math.abs(samples[first]!) < threshold) first++;
  let last = samples.length - 1;
  while (last > first && Math.abs(samples[last]!) < threshold) last--;
  if (first >= last) return { start: 0, end: samples.length / sampleRate };
  return { start: first / sampleRate, end: (last + 1) / sampleRate };
}

const AMBIENT_VOLUME = 0.12;
const FLOURISH_VOLUME = 0.35;
const JINGLE_VOLUME = 0.6;
const FADE_SECONDS = 1.2;

type Ctx = AudioContext;

class AppSound {
  private manifest: SoundManifest = EMPTY;
  private loaded: Promise<void> | null = null;
  private ctx: Ctx | null = null;
  private ambientGain: GainNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientIndex = 0;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private starting = false;
  private jingle: HTMLAudioElement | null = null;
  private flourishTimer: ReturnType<typeof setTimeout> | null = null;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;
  private enabled = true;
  private allowed = false; // ¿la pantalla actual permite música?
  private unlocked = false; // ¿ha habido ya un toque del usuario?

  load(): Promise<void> {
    if (!this.loaded) {
      // Cualquier toque, en cualquier pantalla (también en la bienvenida), desbloquea el audio.
      if (typeof window !== 'undefined') {
        const first = () => {
          // Por si el fondo arrancó en pausa (sin permiso de audio): con el toque se reanuda.
          if (this.ctx?.state === 'suspended') void this.ctx.resume().catch(() => undefined);
          this.unlock();
        };
        window.addEventListener('pointerdown', first, { once: true, capture: true });
        window.addEventListener('keydown', first, { once: true, capture: true });
      }
      this.loaded = fetch(`${import.meta.env.BASE_URL}sounds/sounds.json`, { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          this.manifest = parseManifest(j);
        })
        .catch(() => {
          this.manifest = EMPTY;
        });
    }
    return this.loaded;
  }

  get hasMusic() {
    return this.manifest.ambient.length > 0 || this.manifest.jingle !== null;
  }

  get credits(): SoundEntry[] {
    const m = this.manifest;
    return [...(m.jingle ? [m.jingle] : []), ...m.ambient, ...m.flourishes];
  }

  private url(e: SoundEntry) {
    return `${import.meta.env.BASE_URL}sounds/${e.file}`;
  }

  /**
   * Marca sonora de la entrada. Sigue sonando aunque la animación ya haya terminado;
   * la base de fondo espera a que acabe. Devuelve false si no pudo sonar.
   */
  async playJingle(): Promise<boolean> {
    await this.load();
    const j = this.manifest.jingle;
    if (!j || !this.enabled) return false;
    try {
      const a = new Audio(this.url(j));
      a.volume = JINGLE_VOLUME;
      const release = () => {
        if (this.jingle === a) this.jingle = null;
        this.update();
      };
      a.onended = release;
      a.onerror = release;
      this.jingle = a;
      await a.play();
      // Si la entrada ha podido sonar sin toque (como en la APK), el fondo también puede.
      this.unlocked = true;
      return true;
    } catch {
      this.jingle = null;
      this.update();
      return false;
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!on && this.jingle) {
      this.jingle.pause();
      this.jingle = null;
    }
    this.update();
  }

  /** La pantalla actual: en las de práctica no suena nada. */
  setAllowed(on: boolean) {
    this.allowed = on;
    if (!on && this.jingle) {
      this.jingle.pause();
      this.jingle = null;
    }
    this.update();
  }

  /** Primer toque del usuario: a partir de aquí el navegador deja sonar audio. */
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.update();
  }

  private get shouldPlay() {
    return this.enabled && this.allowed && this.unlocked;
  }

  private update() {
    if (this.shouldPlay && !this.jingle) void this.startAmbient();
    else if (!this.shouldPlay) this.stopAmbient();
  }

  private context(): Ctx | null {
    if (this.ctx) return this.ctx;
    const AC = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext
      ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0;
    this.ambientGain.connect(this.ctx.destination);
    return this.ctx;
  }

  private buffer(ctx: Ctx, e: SoundEntry): Promise<AudioBuffer | null> {
    let b = this.buffers.get(e.file);
    if (!b) {
      b = fetch(this.url(e))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('sin archivo'))))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null);
      this.buffers.set(e.file, b);
    }
    return b;
  }

  private async startAmbient() {
    if (this.starting) return;
    this.starting = true;
    try {
      await this.load();
      const list = this.manifest.ambient;
      if (list.length === 0 || !this.shouldPlay || this.jingle) return;
      const ctx = this.context();
      if (!ctx || !this.ambientGain) return;
      if (this.stopTimer) clearTimeout(this.stopTimer);
      this.stopTimer = null;
      if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined);
      if (!this.ambientSource) {
        const entry = list[this.ambientIndex % list.length]!;
        const buf = await this.buffer(ctx, entry);
        if (!buf || !this.shouldPlay || this.jingle || this.ambientSource) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const { start, end } = loopBounds(buf.getChannelData(0), buf.sampleRate);
        if (list.length === 1) {
          src.loop = true;
          src.loopStart = start;
          src.loopEnd = end;
        } else {
          src.onended = () => {
            if (this.ambientSource !== src) return;
            this.ambientIndex++;
            this.ambientSource = null;
            this.update();
          };
        }
        src.connect(this.ambientGain);
        src.start(0, start);
        this.ambientSource = src;
      }
      this.rampTo(AMBIENT_VOLUME);
      this.scheduleFlourish();
    } finally {
      this.starting = false;
    }
  }

  private stopAmbient() {
    if (this.flourishTimer) clearTimeout(this.flourishTimer);
    this.flourishTimer = null;
    if (!this.ambientSource) return;
    this.rampTo(0);
    if (this.stopTimer) clearTimeout(this.stopTimer);
    this.stopTimer = setTimeout(() => {
      this.stopTimer = null;
      const src = this.ambientSource;
      this.ambientSource = null;
      try {
        src?.stop();
      } catch {
        // ya estaba parada
      }
    }, FADE_SECONDS * 1000 + 100);
  }

  private rampTo(target: number) {
    const ctx = this.ctx;
    const g = this.ambientGain?.gain;
    if (!ctx || !g) return;
    const now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(target, now + FADE_SECONDS);
  }

  private scheduleFlourish() {
    if (this.flourishTimer || this.manifest.flourishes.length === 0) return;
    this.flourishTimer = setTimeout(() => {
      this.flourishTimer = null;
      if (!this.shouldPlay) return;
      const list = this.manifest.flourishes;
      const f = new Audio(this.url(list[Math.floor(Math.random() * list.length)]!));
      f.volume = FLOURISH_VOLUME;
      void f.play().catch(() => undefined);
      this.scheduleFlourish();
    }, nextFlourishDelay() * 1000);
  }
}

export const appSound = new AppSound();
