import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import {
  DEFAULT_SETTINGS,
  EMPTY_PROGRESS,
  type AudioValidationRun,
  type PracticeSession,
  type Progress,
  type UserSettings,
} from '../../types/models';
import type { Repositories } from './repositories';
import { migrateProgress, migrateSettings } from './migrate';

interface SquierDB extends DBSchema {
  documents: { key: 'settings' | 'progress'; value: UserSettings | Progress };
  sessions: { key: number; value: PracticeSession };
  audioValidation: { key: number; value: AudioValidationRun };
}

export const DB_NAME = 'squier-guitarra';
const DB_VERSION = 1;

export function openSquierDb(name = DB_NAME): Promise<IDBPDatabase<SquierDB>> {
  return openDB<SquierDB>(name, DB_VERSION, {
    upgrade(db) {
      db.createObjectStore('documents');
      db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
      db.createObjectStore('audioValidation', { keyPath: 'id', autoIncrement: true });
    },
  });
}

/** Repositorios locales sobre IndexedDB. */
export function createIndexedDbRepositories(name = DB_NAME): Repositories {
  const dbPromise = openSquierDb(name);
  return {
    settings: {
      async get() {
        const v = await (await dbPromise).get('documents', 'settings');
        return v ? migrateSettings(v) : { ...DEFAULT_SETTINGS };
      },
      async save(s) {
        await (await dbPromise).put('documents', s, 'settings');
      },
    },
    progress: {
      async get() {
        // El progreso antiguo se migra al leerlo; se guarda en el formato nuevo en la siguiente escritura.
        const v = await (await dbPromise).get('documents', 'progress');
        return v ? migrateProgress(v) : { ...EMPTY_PROGRESS };
      },
      async save(p) {
        await (await dbPromise).put('documents', p, 'progress');
      },
    },
    sessions: {
      async add(s) {
        const { id: _id, ...rest } = s;
        await (await dbPromise).add('sessions', rest as PracticeSession);
      },
      async list() {
        return (await dbPromise).getAll('sessions');
      },
    },
    audioValidation: {
      async add(r) {
        const { id: _id, ...rest } = r;
        await (await dbPromise).add('audioValidation', rest as AudioValidationRun);
      },
      async list() {
        return (await dbPromise).getAll('audioValidation');
      },
    },
    async clearAll() {
      const db = await dbPromise;
      const tx = db.transaction(['documents', 'sessions', 'audioValidation'], 'readwrite');
      await Promise.all([
        tx.objectStore('documents').clear(),
        tx.objectStore('sessions').clear(),
        tx.objectStore('audioValidation').clear(),
        tx.done,
      ]);
    },
  };
}
