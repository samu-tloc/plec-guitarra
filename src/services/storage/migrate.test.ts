import { describe, expect, it } from 'vitest';
import { openDB } from 'idb';
import { createIndexedDbRepositories } from './indexedDb';
import { migrateProgress } from './migrate';
import { validateBackup } from './backup';
import { DEFAULT_SETTINGS } from '../../types/models';

/** Progreso tal y como lo guardaba la Fase 1 (schemaVersion 1). */
const V1_PROGRESS = {
  schemaVersion: 1,
  lessons: {
    lesson_0001: { firstCompletedAt: '2026-12-13T10:00:00.000Z', timesCompleted: 2, audioVerifiedSteps: 1 },
    lesson_0002: { firstCompletedAt: '2026-12-13T10:20:00.000Z', timesCompleted: 1, audioVerifiedSteps: 6 },
    lesson_0003: { firstCompletedAt: '2026-12-13T11:00:00.000Z', timesCompleted: 1, audioVerifiedSteps: 2 },
  },
  skills: { open_strings: 'verified', tab_reading: 'practiced' },
  xp: 35,
  currentStreak: 3,
  longestStreak: 4,
  lastPracticeLocalDate: '2026-12-13',
  days: { '2026-12-13': { activeSeconds: 900, lessonsCompleted: 4, xp: 35 } },
  songsPracticed: { song_original_001: { timesPracticed: 3, lastPracticedAt: '2026-12-13T11:30:00.000Z' } },
};

describe('migración del progreso v1 → v2', () => {
  it('conserva todo lo anterior y añade púas con crédito retroactivo', () => {
    const p = migrateProgress(V1_PROGRESS);
    expect(p.schemaVersion).toBe(2);
    expect(p.lessons).toEqual(V1_PROGRESS.lessons);
    expect(p.skills).toEqual(V1_PROGRESS.skills);
    expect(p.xp).toBe(35);
    expect(p.currentStreak).toBe(3);
    expect(p.longestStreak).toBe(4);
    expect(p.days).toEqual(V1_PROGRESS.days);
    expect(p.songsPracticed).toEqual(V1_PROGRESS.songsPracticed);
    // 3 lecciones × 10 + hito de 3 días (15)
    expect(p.picks).toBe(45);
    expect(p.streakMilestones).toEqual([3]);
    expect(p.accessoriesOwned).toEqual([]);
    expect(p.venuesReached).toEqual([]);
  });

  it('no toca un progreso que ya es v2 y limpia accesorios inválidos', () => {
    const v2 = { ...migrateProgress(V1_PROGRESS), picks: 7, accessoriesOwned: ['sunglasses', 'inventado'], accessoriesEquipped: { eyes: 'sunglasses', head: 'hat' } };
    const p = migrateProgress(v2);
    expect(p.picks).toBe(7);
    expect(p.accessoriesOwned).toEqual(['sunglasses']);
    expect(p.accessoriesEquipped).toEqual({ eyes: 'sunglasses' });
  });

  it('lee de IndexedDB un progreso v1 guardado por la versión anterior sin perderlo', async () => {
    const name = 'migracion-db';
    // Simula la base de datos que dejó la Fase 1.
    const db = await openDB(name, 1, {
      upgrade(d) {
        d.createObjectStore('documents');
        d.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true });
        d.createObjectStore('audioValidation', { keyPath: 'id', autoIncrement: true });
      },
    });
    await db.put('documents', V1_PROGRESS, 'progress');
    await db.put('documents', { ...DEFAULT_SETTINGS, schemaVersion: 1, onboardingCompleted: true, dailyGoalMinutes: 15 }, 'settings');
    db.close();

    const repos = createIndexedDbRepositories(name);
    const p = await repos.progress.get();
    expect(p.xp).toBe(35);
    expect(Object.keys(p.lessons)).toHaveLength(3);
    expect(p.picks).toBe(45);
    const s = await repos.settings.get();
    expect(s.onboardingCompleted).toBe(true);
    expect(s.dailyGoalMinutes).toBe(15);
  });

  it('acepta copias de seguridad exportadas con la versión anterior', () => {
    const r = validateBackup({
      app: 'squier-guitarra',
      schemaVersion: 1,
      exportedAt: '2026-12-13',
      settings: { ...DEFAULT_SETTINGS, schemaVersion: 1 },
      progress: V1_PROGRESS,
      sessions: [],
      audioValidation: [],
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.backup.progress.xp).toBe(35);
      expect(r.backup.progress.picks).toBe(45);
    }
  });

  it('rechaza copias de una versión futura', () => {
    const r = validateBackup({ app: 'squier-guitarra', schemaVersion: 99, settings: DEFAULT_SETTINGS, progress: V1_PROGRESS, sessions: [], audioValidation: [] });
    expect(r.ok).toBe(false);
  });
});
