import type { AudioValidationRun, PracticeSession, Progress, UserSettings } from '../../types/models';

/**
 * Interfaces de persistencia. Hoy se implementan con IndexedDB en el dispositivo;
 * en el futuro puede añadirse una implementación remota sin tocar las pantallas.
 */
export interface UserSettingsRepository {
  get(): Promise<UserSettings>;
  save(settings: UserSettings): Promise<void>;
}

export interface ProgressRepository {
  get(): Promise<Progress>;
  save(progress: Progress): Promise<void>;
}

export interface PracticeSessionRepository {
  add(session: PracticeSession): Promise<void>;
  list(): Promise<PracticeSession[]>;
}

export interface AudioValidationRepository {
  add(run: AudioValidationRun): Promise<void>;
  list(): Promise<AudioValidationRun[]>;
}

/** El contenido (lecciones, piezas, acordes) es estático en esta fase; ver data/. */
export interface ContentRepository<TLesson, TSong> {
  listLessons(): TLesson[];
  getLesson(id: string): TLesson | undefined;
  listSongs(): TSong[];
  getSong(id: string): TSong | undefined;
}

export interface Repositories {
  settings: UserSettingsRepository;
  progress: ProgressRepository;
  sessions: PracticeSessionRepository;
  audioValidation: AudioValidationRepository;
  /** Borra todos los datos locales. */
  clearAll(): Promise<void>;
}
