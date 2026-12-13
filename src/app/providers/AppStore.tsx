import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLatest } from '../../utils/useLatest';
import { DEFAULT_SETTINGS, EMPTY_PROGRESS, type AudioValidationRun, type PracticeKind, type Progress, type UserSettings } from '../../types/models';
import type { Repositories } from '../../services/storage/repositories';
import { localDateKey } from '../../domain/gamification/dates';
import {
  addPracticeSeconds,
  completeLesson as completeLessonRule,
  markSkill as markSkillRule,
  recordSongPractice,
  type LessonCompletionInput,
  type LessonCompletionResult,
} from '../../domain/gamification/progress';
import type { SkillState } from '../../domain/learning/skills';

interface AppStoreValue {
  ready: boolean;
  loadError: string | null;
  settings: UserSettings;
  progress: Progress;
  repos: Repositories;
  today: string;
  audioValidationRuns: AudioValidationRun[];
  /** true solo si una prueba guiada con guitarra real detectó las seis cuerdas. */
  audioValidated: boolean;
  addAudioValidation(run: AudioValidationRun): Promise<void>;
  updateSettings(patch: Partial<UserSettings>): Promise<void>;
  completeLesson(input: Omit<LessonCompletionInput, 'now' | 'today'>): Promise<LessonCompletionResult>;
  addPractice(kind: PracticeKind, seconds: number, refId?: string, startedAt?: Date): Promise<void>;
  markSkill(skillId: string, state: SkillState): Promise<void>;
  markSongPracticed(songId: string): Promise<void>;
  reload(): Promise<void>;
}

export function isFullValidation(run: AudioValidationRun): boolean {
  return run.strings.length === 6 && run.strings.every((s) => s.detected);
}

const Ctx = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ repos, children, now = () => new Date() }: { repos: Repositories; children: ReactNode; now?: () => Date }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [audioValidationRuns, setAudioValidationRuns] = useState<AudioValidationRun[]>([]);
  const progressRef = useLatest(progress);
  const settingsRef = useLatest(settings);
  const [today, setToday] = useState(() => localDateKey(now()));

  const reload = useCallback(async () => {
    try {
      const [s, p, v] = await Promise.all([repos.settings.get(), repos.progress.get(), repos.audioValidation.list()]);
      setSettings(s);
      setProgress(p);
      setAudioValidationRuns(v);
      setLoadError(null);
    } catch (e) {
      setLoadError((e as Error).message || 'No se pudieron leer los datos guardados.');
    } finally {
      setReady(true);
    }
  }, [repos]);

  useEffect(() => {
    const id = setTimeout(() => void reload(), 0);
    return () => clearTimeout(id);
  }, [reload]);

  // Cambio de día con la app abierta (medianoche).
  useEffect(() => {
    const id = setInterval(() => setToday(localDateKey(now())), 30_000);
    return () => clearInterval(id);
  }, [now]);

  const saveProgress = useCallback(
    async (next: Progress) => {
      progressRef.current = next;
      setProgress(next);
      await repos.progress.save(next);
    },
    [repos, progressRef],
  );

  const value = useMemo<AppStoreValue>(
    () => ({
      ready,
      loadError,
      settings,
      progress,
      repos,
      today,
      audioValidationRuns,
      audioValidated: audioValidationRuns.some(isFullValidation),
      async addAudioValidation(run) {
        await repos.audioValidation.add(run);
        setAudioValidationRuns(await repos.audioValidation.list());
      },
      async updateSettings(patch) {
        const next = { ...settingsRef.current, ...patch };
        settingsRef.current = next;
        setSettings(next);
        await repos.settings.save(next);
      },
      async completeLesson(input) {
        const date = now();
        const result = completeLessonRule(progressRef.current, { ...input, now: date, today: localDateKey(date) });
        await saveProgress(result.progress);
        return result;
      },
      async addPractice(kind, seconds, refId, startedAt) {
        const s = Math.round(seconds);
        if (s <= 0) return;
        const date = now();
        await saveProgress(addPracticeSeconds(progressRef.current, localDateKey(date), s));
        await repos.sessions.add({
          kind,
          refId,
          startedAt: (startedAt ?? new Date(date.getTime() - s * 1000)).toISOString(),
          endedAt: date.toISOString(),
          activeSeconds: s,
        });
      },
      async markSkill(skillId, state) {
        await saveProgress(markSkillRule(progressRef.current, skillId, state));
      },
      async markSongPracticed(songId) {
        await saveProgress(recordSongPractice(progressRef.current, songId, now()));
      },
      reload,
    }),
    [ready, loadError, settings, progress, repos, today, audioValidationRuns, now, saveProgress, reload, progressRef, settingsRef],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore(): AppStoreValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppStore debe usarse dentro de AppStoreProvider');
  return v;
}
