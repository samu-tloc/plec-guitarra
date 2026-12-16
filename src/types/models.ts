import type { ChordNotation } from '../domain/music/notes';
import type { SkillState } from '../domain/learning/skills';

/** v2 (dic 2026): añade púas, accesorios de Plec, locales de la gira e hitos de racha. */
export const SCHEMA_VERSION = 2 as const;

export type DailyGoalMinutes = 5 | 10 | 15;

export interface UserSettings {
  schemaVersion: typeof SCHEMA_VERSION;
  onboardingCompleted: boolean;
  instrument: 'electric';
  strings: 6;
  tuningId: 'standard_e';
  experienceLevel: 'absolute_beginner';
  dailyGoalMinutes: DailyGoalMinutes;
  language: 'es-ES';
  chordNotation: ChordNotation;
  /** Frecuencia de referencia del La4 para el afinador (Hz). */
  a4Frequency: number;
  /** Volumen de metrónomo y sonidos de referencia (0–1). */
  volume: number;
  /**
   * Cómo llega la guitarra al micrófono. «unplugged» (eléctrica sin amplificador)
   * escucha con más sensibilidad. Opcional: las copias antiguas no lo tienen.
   */
  micMode?: MicMode;
  /** Música de la app (entrada y fondo). Opcional: por defecto encendida. */
  musicEnabled?: boolean;
}

export type MicMode = 'unplugged' | 'amp';

export const DEFAULT_SETTINGS: UserSettings = {
  schemaVersion: SCHEMA_VERSION,
  onboardingCompleted: false,
  instrument: 'electric',
  strings: 6,
  tuningId: 'standard_e',
  experienceLevel: 'absolute_beginner',
  dailyGoalMinutes: 10,
  language: 'es-ES',
  chordNotation: 'both',
  a4Frequency: 440,
  volume: 0.7,
};

export interface DayLog {
  /** Segundos de práctica activa (ejercicios, metrónomo, afinador, piezas). */
  activeSeconds: number;
  lessonsCompleted: number;
  /** Fans ganados ese día (en el código se llama xp). */
  xp: number;
  /** Púas ganadas ese día por repasos y piezas (tiene tope diario). */
  practicePicks?: number;
  /** Ya se dio el premio por cumplir el objetivo diario. */
  goalBonus?: boolean;
  /** Reto del día superado. */
  challengeDone?: boolean;
  /** Reto del día, fijado al abrir la app ese día. */
  challenge?: import('../domain/gamification/challenge').DailyChallenge;
}

export interface LessonRecord {
  firstCompletedAt: string;
  timesCompleted: number;
  /** Pasos verificados por audio la última vez. */
  audioVerifiedSteps: number;
}

export interface Progress {
  schemaVersion: typeof SCHEMA_VERSION;
  lessons: Record<string, LessonRecord>;
  skills: Record<string, SkillState>;
  /** Fans (antes «XP»). Te llevan de local en local en la gira. */
  xp: number;
  /** Púas: monedas para la tienda de Plec. */
  picks: number;
  accessoriesOwned: string[];
  accessoriesEquipped: Partial<Record<'eyes' | 'head', string>>;
  /** Locales de la gira ya alcanzados (para dar su regalo una sola vez). */
  venuesReached: string[];
  /** Hitos de racha ya premiados (en días). */
  streakMilestones: number[];
  currentStreak: number;
  longestStreak: number;
  lastPracticeLocalDate: string | null;
  days: Record<string, DayLog>;
  songsPracticed: Record<string, { timesPracticed: number; lastPracticedAt: string }>;
}

export const EMPTY_PROGRESS: Progress = {
  schemaVersion: SCHEMA_VERSION,
  lessons: {},
  skills: {},
  xp: 0,
  picks: 0,
  accessoriesOwned: [],
  accessoriesEquipped: {},
  venuesReached: [],
  streakMilestones: [],
  currentStreak: 0,
  longestStreak: 0,
  lastPracticeLocalDate: null,
  days: {},
  songsPracticed: {},
};

export type PracticeKind = 'lesson' | 'tuner' | 'metronome' | 'song' | 'notes' | 'chords' | 'audio_validation';

export interface PracticeSession {
  id?: number;
  kind: PracticeKind;
  refId?: string;
  startedAt: string;
  endedAt: string;
  activeSeconds: number;
}

/** Resultado de la prueba guiada de audio con guitarra real. Solo números, nunca audio. */
export interface AudioValidationRun {
  id?: number;
  startedAt: string;
  finishedAt: string;
  userAgent: string;
  sampleRate: number;
  estimatedLatencyMs: number;
  noiseFloorDb: number | null;
  /** Notas «confirmadas» durante 2 s de silencio (deberían ser 0). */
  silenceFalsePositives: number;
  inputSetup: 'laptop_mic' | 'amp_and_mic' | 'audio_interface' | 'other';
  strings: Array<{
    stringNumber: number;
    detected: boolean;
    secondsToDetect: number | null;
    meanCents: number | null;
    meanConfidence: number | null;
    /** Lecturas estables de una nota distinta a la esperada mientras se probaba esta cuerda. */
    wrongNoteReadings: number;
  }>;
}
