import type { DayLog, Progress } from '../../types/models';
import { upgradeSkill, type SkillState } from '../learning/skills';
import { daysBetween } from './dates';
import {
  FREE_PRACTICE_DAILY_CAP_SECONDS,
  REPEAT_LESSON_XP,
  STREAK_MIN_ACTIVE_SECONDS,
  STREAK_MIN_LESSONS,
  PICKS_DAILY_PRACTICE_CAP,
  PICKS_FIRST_LESSON,
  PICKS_REPEAT_LESSON,
} from './rules';

const emptyDay = (): DayLog => ({ activeSeconds: 0, lessonsCompleted: 0, xp: 0 });

export function dayLog(progress: Progress, dateKey: string): DayLog {
  return progress.days[dateKey] ?? emptyDay();
}

export function dayQualifiesForStreak(day: DayLog): boolean {
  return day.lessonsCompleted >= STREAK_MIN_LESSONS || day.activeSeconds >= STREAK_MIN_ACTIVE_SECONDS;
}

/** Actualiza la racha si el día de hoy ya cumple el mínimo. Idempotente dentro del mismo día. */
export function applyStreak(progress: Progress, today: string): Progress {
  if (!dayQualifiesForStreak(dayLog(progress, today))) return progress;
  const last = progress.lastPracticeLocalDate;
  if (last === today) return progress;
  let current = 1;
  if (last && daysBetween(last, today) === 1) current = progress.currentStreak + 1;
  return {
    ...progress,
    currentStreak: current,
    longestStreak: Math.max(progress.longestStreak, current),
    lastPracticeLocalDate: today,
  };
}

/** Racha a mostrar hoy: si ayer no se practicó (ni hoy), la racha está rota. */
export function visibleStreak(progress: Progress, today: string): number {
  const last = progress.lastPracticeLocalDate;
  if (!last) return 0;
  const gap = daysBetween(last, today);
  return gap <= 1 ? progress.currentStreak : 0;
}

export function addPracticeSeconds(progress: Progress, today: string, seconds: number): Progress {
  if (seconds <= 0) return progress;
  const day = dayLog(progress, today);
  const capped = Math.min(day.activeSeconds + seconds, FREE_PRACTICE_DAILY_CAP_SECONDS);
  const next = { ...progress, days: { ...progress.days, [today]: { ...day, activeSeconds: capped } } };
  return applyStreak(next, today);
}

export interface LessonCompletionInput {
  lessonId: string;
  xp: number;
  skills: Array<{ id: string; state: SkillState }>;
  audioVerifiedSteps: number;
  now: Date;
  today: string;
}

export interface LessonCompletionResult {
  progress: Progress;
  /** Fans ganados (en el código, xp). */
  xpGained: number;
  picksGained: number;
  firstTime: boolean;
  streakIncreased: boolean;
}

export function completeLesson(progress: Progress, input: LessonCompletionInput): LessonCompletionResult {
  const existing = progress.lessons[input.lessonId];
  const firstTime = !existing;
  const xpGained = firstTime ? input.xp : REPEAT_LESSON_XP;
  const skills = { ...progress.skills };
  for (const s of input.skills) skills[s.id] = upgradeSkill(skills[s.id], s.state);
  const day = dayLog(progress, input.today);
  // Púas: la primera vez siempre; los repasos dan pocas y con tope diario (ver tour.ts).
  const usedPractice = day.practicePicks ?? 0;
  const repeatPicks = firstTime ? 0 : Math.max(0, Math.min(PICKS_REPEAT_LESSON, PICKS_DAILY_PRACTICE_CAP - usedPractice));
  const picksGained = firstTime ? PICKS_FIRST_LESSON : repeatPicks;
  let next: Progress = {
    ...progress,
    xp: progress.xp + xpGained,
    picks: progress.picks + picksGained,
    skills,
    lessons: {
      ...progress.lessons,
      [input.lessonId]: {
        firstCompletedAt: existing?.firstCompletedAt ?? input.now.toISOString(),
        timesCompleted: (existing?.timesCompleted ?? 0) + 1,
        audioVerifiedSteps: input.audioVerifiedSteps,
      },
    },
    days: {
      ...progress.days,
      [input.today]: {
        ...day,
        lessonsCompleted: day.lessonsCompleted + 1,
        xp: day.xp + xpGained,
        ...(repeatPicks > 0 ? { practicePicks: usedPractice + repeatPicks } : {}),
      },
    },
  };
  const before = next.currentStreak;
  const beforeDate = next.lastPracticeLocalDate;
  next = applyStreak(next, input.today);
  const streakIncreased = next.lastPracticeLocalDate !== beforeDate || next.currentStreak !== before;
  return { progress: next, xpGained, picksGained, firstTime, streakIncreased };
}

export function recordSongPractice(progress: Progress, songId: string, now: Date): Progress {
  const prev = progress.songsPracticed[songId];
  return {
    ...progress,
    songsPracticed: {
      ...progress.songsPracticed,
      [songId]: { timesPracticed: (prev?.timesPracticed ?? 0) + 1, lastPracticedAt: now.toISOString() },
    },
  };
}

export function markSkill(progress: Progress, skillId: string, state: SkillState): Progress {
  return { ...progress, skills: { ...progress.skills, [skillId]: upgradeSkill(progress.skills[skillId], state) } };
}

/** Progreso del objetivo diario (0–1). */
export function dailyGoalRatio(progress: Progress, today: string, goalMinutes: number): number {
  return Math.min(1, dayLog(progress, today).activeSeconds / (goalMinutes * 60));
}
