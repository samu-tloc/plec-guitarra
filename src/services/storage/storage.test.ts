import { describe, expect, it } from 'vitest';
import { createIndexedDbRepositories } from './indexedDb';
import { createBackup, restoreBackup, validateBackup } from './backup';
import { DEFAULT_SETTINGS, EMPTY_PROGRESS } from '../../types/models';

let n = 0;
const fresh = () => createIndexedDbRepositories(`test-db-${n++}`);

describe('repositorios IndexedDB', () => {
  it('devuelve valores por defecto la primera vez', async () => {
    const r = fresh();
    expect(await r.settings.get()).toEqual(DEFAULT_SETTINGS);
    expect(await r.progress.get()).toEqual(EMPTY_PROGRESS);
  });
  it('conserva los datos al «reabrir» la app', async () => {
    const name = `test-db-${n++}`;
    const a = createIndexedDbRepositories(name);
    await a.progress.save({ ...EMPTY_PROGRESS, xp: 42 });
    await a.settings.save({ ...DEFAULT_SETTINGS, dailyGoalMinutes: 15 });
    const b = createIndexedDbRepositories(name);
    expect((await b.progress.get()).xp).toBe(42);
    expect((await b.settings.get()).dailyGoalMinutes).toBe(15);
  });
  it('borra todo', async () => {
    const r = fresh();
    await r.progress.save({ ...EMPTY_PROGRESS, xp: 5 });
    await r.sessions.add({ kind: 'tuner', startedAt: 'a', endedAt: 'b', activeSeconds: 3 });
    await r.clearAll();
    expect((await r.progress.get()).xp).toBe(0);
    expect(await r.sessions.list()).toEqual([]);
  });
});

describe('copia de seguridad', () => {
  it('exporta y restaura en otro «dispositivo»', async () => {
    const a = fresh();
    await a.progress.save({ ...EMPTY_PROGRESS, xp: 30, currentStreak: 2 });
    await a.sessions.add({ kind: 'song', startedAt: 'x', endedAt: 'y', activeSeconds: 60 });
    const backup = JSON.parse(JSON.stringify(await createBackup(a)));
    const v = validateBackup(backup);
    expect(v.ok).toBe(true);
    const b = fresh();
    if (v.ok) await restoreBackup(b, v.backup);
    expect((await b.progress.get()).xp).toBe(30);
    expect(await b.sessions.list()).toHaveLength(1);
  });
  it('rechaza archivos que no son copias válidas', () => {
    expect(validateBackup(null).ok).toBe(false);
    expect(validateBackup({ app: 'otra' }).ok).toBe(false);
    const bad = validateBackup({ app: 'squier-guitarra', schemaVersion: 1, settings: { ...DEFAULT_SETTINGS, dailyGoalMinutes: 99 }, progress: EMPTY_PROGRESS, sessions: [], audioValidation: [] });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.join(' ')).toMatch(/Objetivo diario/);
  });
});
