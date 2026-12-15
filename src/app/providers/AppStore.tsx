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
import {
  PICKS_SONG_PLAYTHROUGH,
  addPracticePicks,
  buyAccessory as buyAccessoryRule,
  settleRewards,
  toggleAccessory as toggleAccessoryRule,
  type BuyResult,
  type RewardEvent,
} from '../../domain/gamification/tour';
import { CHALLENGE_FANS, CHALLENGE_PICKS, completeChallenge, lessonMeetsChallenge, songMeetsChallenge, todayChallenge } from '../../domain/gamification/challenge';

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
  completeLesson(input: Omit<LessonCompletionInput, 'now' | 'today'>): Promise<LessonCompletionResult & { rewards: RewardEvent[] }>;
  addPractice(kind: PracticeKind, seconds: number, refId?: string, startedAt?: Date): Promise<void>;
  markSkill(skillId: string, state: SkillState): Promise<void>;
  /** Pieza tocada de principio a fin (autoevaluación). speed y guide sirven para el reto del día. */
  markSongPracticed(songId: string, how?: { speed: number; guide: boolean }): Promise<void>;
  /** Recompensas recién ganadas (local nuevo, regalo, objetivo diario, racha) pendientes de mostrar. */
  rewardEvents: RewardEvent[];
  dismissRewards(): void;
  buyAccessory(id: string): Promise<BuyResult>;
  toggleAccessory(id: string): Promise<void>;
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
  const [rewardEvents, setRewardEvents] = useState<RewardEvent[]>([]);
  const progressRef = useLatest(progress);
  const settingsRef = useLatest(settings);
  const [today, setToday] = useState(() => localDateKey(now()));
  // `now` puede ser una función nueva en cada render: se lee siempre a través de una ref.
  const nowRef = useLatest(now);

  const reload = useCallback(async () => {
    try {
      const [s, p, v] = await Promise.all([repos.settings.get(), repos.progress.get(), repos.audioValidation.list()]);
      setSettings(s);
      const settled = settleRewards(p, localDateKey(nowRef.current()), s.dailyGoalMinutes);
      setProgress(settled.progress);
      if (settled.events.length) setRewardEvents((e) => [...e, ...settled.events]);
      if (settled.progress !== p) await repos.progress.save(settled.progress);
      setAudioValidationRuns(v);
      setLoadError(null);
    } catch (e) {
      setLoadError((e as Error).message || 'No se pudieron leer los datos guardados.');
    } finally {
      setReady(true);
    }
  }, [repos, nowRef]);

  useEffect(() => {
    const id = setTimeout(() => void reload(), 0);
    return () => clearTimeout(id);
  }, [reload]);

  // Cambio de día con la app abierta (medianoche).
  useEffect(() => {
    const id = setInterval(() => setToday(localDateKey(now())), 30_000);
    return () => clearInterval(id);
  }, [now]);

  /** Guarda el progreso tras aplicar las recompensas que correspondan. Devuelve las recompensas nuevas. */
  const saveProgress = useCallback(
    async (candidate: Progress, queue = true): Promise<RewardEvent[]> => {
      const { progress: next, events } = settleRewards(candidate, localDateKey(nowRef.current()), settingsRef.current.dailyGoalMinutes);
      progressRef.current = next;
      setProgress(next);
      if (queue && events.length) setRewardEvents((e) => [...e, ...events]);
      await repos.progress.save(next);
      return events;
    },
    [repos, progressRef, settingsRef, nowRef],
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
        const day = localDateKey(date);
        const challenge = todayChallenge(progressRef.current, day);
        const result = completeLessonRule(progressRef.current, { ...input, now: date, today: day });
        let candidate = result.progress;
        const extra: RewardEvent[] = [];
        if (lessonMeetsChallenge(challenge, input.lessonId)) {
          const c = completeChallenge(candidate, day);
          candidate = c.progress;
          if (c.completed) extra.push({ kind: 'challenge', fans: CHALLENGE_FANS, picks: CHALLENGE_PICKS });
        }
        // Las recompensas de esta lección se muestran en su pantalla final, no en la cola general.
        const rewards = await saveProgress(candidate, false);
        return { ...result, progress: progressRef.current, rewards: [...extra, ...rewards] };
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
      async markSongPracticed(songId, how) {
        const date = now();
        const day = localDateKey(date);
        // El reto se calcula con el progreso de antes de esta vez (no cambia a mitad).
        const challenge = todayChallenge(progressRef.current, day);
        const withSong = recordSongPractice(progressRef.current, songId, date);
        let candidate = addPracticePicks(withSong, day, PICKS_SONG_PLAYTHROUGH).progress;
        if (how && songMeetsChallenge(challenge, songId, how.speed, how.guide)) {
          const c = completeChallenge(candidate, day);
          candidate = c.progress;
          if (c.completed) setRewardEvents((e) => [...e, { kind: 'challenge', fans: CHALLENGE_FANS, picks: CHALLENGE_PICKS }]);
        }
        await saveProgress(candidate);
      },
      rewardEvents,
      dismissRewards() {
        setRewardEvents([]);
      },
      async buyAccessory(id) {
        const r = buyAccessoryRule(progressRef.current, id);
        if (r.ok) await saveProgress(r.progress);
        return r;
      },
      async toggleAccessory(id) {
        await saveProgress(toggleAccessoryRule(progressRef.current, id));
      },
      reload,
    }),
    [ready, loadError, settings, progress, repos, today, audioValidationRuns, rewardEvents, now, saveProgress, reload, progressRef, settingsRef],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore(): AppStoreValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppStore debe usarse dentro de AppStoreProvider');
  return v;
}
