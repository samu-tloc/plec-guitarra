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

const AMBIENT_VOLUME = 0.22;
const FLOURISH_VOLUME = 0.35;
const JINGLE_VOLUME = 0.6;

class AppSound {
  private manifest: SoundManifest = EMPTY;
  private loaded: Promise<void> | null = null;
  private ambient: HTMLAudioElement | null = null;
  private ambientIndex = 0;
  private flourishTimer: ReturnType<typeof setTimeout> | null = null;
  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private enabled = true;
  private allowed = false; // ¿la pantalla actual permite música?
  private unlocked = false; // ¿ha habido ya un toque del usuario?

  load(): Promise<void> {
    if (!this.loaded) {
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

  /** Marca sonora de la entrada. Devuelve false si no pudo sonar (sin archivo, apagada o sin toque previo). */
  async playJingle(): Promise<boolean> {
    await this.load();
    const j = this.manifest.jingle;
    if (!j || !this.enabled) return false;
    try {
      const a = new Audio(this.url(j));
      a.volume = JINGLE_VOLUME;
      await a.play();
      return true;
    } catch {
      return false;
    }
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    this.update();
  }

  /** La pantalla actual: en las de práctica no suena nada. */
  setAllowed(on: boolean) {
    this.allowed = on;
    this.update();
  }

  /** Primer toque del usuario: a partir de aquí el navegador deja sonar audio. */
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.update();
  }

  private update() {
    const shouldPlay = this.enabled && this.allowed && this.unlocked;
    if (shouldPlay) void this.startAmbient();
    else this.stopAmbient();
  }

  private async startAmbient() {
    await this.load();
    if (!(this.enabled && this.allowed && this.unlocked)) return;
    const list = this.manifest.ambient;
    if (list.length === 0) return;
    if (!this.ambient) {
      const a = new Audio(this.url(list[this.ambientIndex % list.length]!));
      a.loop = list.length === 1;
      a.onended = () => {
        this.ambientIndex++;
        this.ambient = null;
        this.update();
      };
      this.ambient = a;
    }
    this.fadeTo(AMBIENT_VOLUME);
    try {
      await this.ambient.play();
    } catch {
      // Sin permiso para sonar todavía: se intentará en el próximo toque.
      this.unlocked = false;
    }
    this.scheduleFlourish();
  }

  private stopAmbient() {
    if (this.flourishTimer) clearTimeout(this.flourishTimer);
    this.flourishTimer = null;
    if (this.ambient) this.fadeTo(0, () => this.ambient?.pause());
  }

  private fadeTo(target: number, done?: () => void) {
    const a = this.ambient;
    if (!a) return;
    if (this.fadeTimer) clearInterval(this.fadeTimer);
    if (target > 0 && a.paused) a.volume = 0;
    this.fadeTimer = setInterval(() => {
      const step = 0.03;
      const v = a.volume + Math.sign(target - a.volume) * step;
      a.volume = Math.min(1, Math.max(0, Math.abs(target - v) < step ? target : v));
      if (a.volume === target) {
        if (this.fadeTimer) clearInterval(this.fadeTimer);
        this.fadeTimer = null;
        done?.();
      }
    }, 40);
  }

  private scheduleFlourish() {
    if (this.flourishTimer || this.manifest.flourishes.length === 0) return;
    this.flourishTimer = setTimeout(() => {
      this.flourishTimer = null;
      if (!(this.enabled && this.allowed && this.unlocked)) return;
      const list = this.manifest.flourishes;
      const f = new Audio(this.url(list[Math.floor(Math.random() * list.length)]!));
      f.volume = FLOURISH_VOLUME;
      void f.play().catch(() => undefined);
      this.scheduleFlourish();
    }, nextFlourishDelay() * 1000);
  }
}

export const appSound = new AppSound();
