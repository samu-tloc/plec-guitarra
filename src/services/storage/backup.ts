import {
  SCHEMA_VERSION,
  type AudioValidationRun,
  type PracticeSession,
  type Progress,
  type UserSettings,
} from '../../types/models';
import type { Repositories } from './repositories';
import { migrateProgress, migrateSettings } from './migrate';

export const BACKUP_APP_ID = 'squier-guitarra';

export interface Backup {
  app: typeof BACKUP_APP_ID;
  schemaVersion: typeof SCHEMA_VERSION;
  exportedAt: string;
  settings: UserSettings;
  progress: Progress;
  sessions: PracticeSession[];
  audioValidation: AudioValidationRun[];
}

export async function createBackup(repos: Repositories, now = new Date()): Promise<Backup> {
  return {
    app: BACKUP_APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    settings: await repos.settings.get(),
    progress: await repos.progress.get(),
    sessions: await repos.sessions.list(),
    audioValidation: await repos.audioValidation.list(),
  };
}

export type ValidationResult = { ok: true; backup: Backup } | { ok: false; errors: string[] };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Valida una copia antes de restaurarla. No confía en nada del archivo. */
export function validateBackup(input: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isObj(input)) return { ok: false, errors: ['El archivo no contiene una copia de seguridad válida.'] };
  if (input.app !== BACKUP_APP_ID) errors.push('El archivo no es una copia de esta aplicación.');
  // Se aceptan copias de versiones anteriores (se migran) pero no de versiones futuras.
  if (!isNum(input.schemaVersion) || input.schemaVersion < 1 || input.schemaVersion > SCHEMA_VERSION)
    errors.push(`Versión de copia no compatible (${String(input.schemaVersion)}).`);
  const s = input.settings;
  if (!isObj(s)) errors.push('Faltan los ajustes.');
  else {
    if (![5, 10, 15].includes(s.dailyGoalMinutes as number)) errors.push('Objetivo diario no válido.');
    if (!['both', 'es', 'international'].includes(s.chordNotation as string)) errors.push('Notación de acordes no válida.');
    if (!isNum(s.a4Frequency) || s.a4Frequency < 400 || s.a4Frequency > 480) errors.push('Frecuencia de referencia no válida.');
  }
  const p = input.progress;
  if (!isObj(p)) errors.push('Falta el progreso.');
  else {
    if (!isNum(p.xp) || p.xp < 0) errors.push('XP no válido.');
    if (!isNum(p.currentStreak) || p.currentStreak < 0) errors.push('Racha no válida.');
    if (!isObj(p.lessons) || !isObj(p.skills) || !isObj(p.days)) errors.push('Estructura de progreso no válida.');
  }
  if (!Array.isArray(input.sessions)) errors.push('Faltan las sesiones de práctica.');
  if (!Array.isArray(input.audioValidation)) errors.push('Faltan las pruebas de audio.');
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    backup: {
      app: BACKUP_APP_ID,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: String(input.exportedAt ?? ''),
      settings: migrateSettings({ ...(s as object), schemaVersion: input.schemaVersion }),
      progress: migrateProgress({ ...(p as object), schemaVersion: (p as { schemaVersion?: unknown }).schemaVersion ?? input.schemaVersion }),
      sessions: input.sessions as PracticeSession[],
      audioValidation: input.audioValidation as AudioValidationRun[],
    },
  };
}

export async function restoreBackup(repos: Repositories, backup: Backup): Promise<void> {
  await repos.clearAll();
  await repos.settings.save(backup.settings);
  await repos.progress.save(backup.progress);
  for (const s of backup.sessions) await repos.sessions.add(s);
  for (const r of backup.audioValidation) await repos.audioValidation.add(r);
}

export function backupFileName(now = new Date()): string {
  const d = now.toISOString().slice(0, 10);
  return `squier-copia-${d}.json`;
}
