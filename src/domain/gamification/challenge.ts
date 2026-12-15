import type { Progress } from '../../types/models';
import { LESSONS } from '../../data/lessons/lessons';
import { SONGS } from '../../data/songs/songs';
import { dayLog } from './progress';

/**
 * Reto del día: una propuesta corta con algo que ya sabes tocar, distinta cada
 * día pero fija durante todo el día. Sirve de repaso (refuerzo) y de motivo para volver.
 * Se completa con una acción real (tocar la pieza entera o repetir la lección),
 * nunca porque la app «haya escuchado» que lo has hecho bien.
 */
export type DailyChallenge =
  | { id: string; kind: 'song'; songId: string; speed: 0.5 | 0.75 | 1; withoutGuide: boolean; title: string; text: string }
  | { id: string; kind: 'lesson'; lessonId: string; title: string; text: string };

export const CHALLENGE_FANS = 10;
export const CHALLENGE_PICKS = 10;

const SPEED_LABEL: Record<0.5 | 0.75 | 1, string> = { 0.5: 'Lenta', 0.75: 'Media', 1: 'Original' };

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function dailyChallenge(dateKey: string, progress: Progress): DailyChallenge | null {
  const done = (id: string) => id in progress.lessons;
  const songs = SONGS.filter((s) => s.bars?.length && (s.unlockedByLessonId === null || done(s.unlockedByLessonId)));
  const lessons = LESSONS.filter((l) => done(l.id) && l.steps.some((st) => st.type !== 'explain' && st.type !== 'multiple_choice' && st.type !== 'tuner'));
  const candidates: DailyChallenge[] = [];
  for (const s of songs) {
    const times = progress.songsPracticed[s.id]?.timesPracticed ?? 0;
    // Cuanto más la has tocado, más exigente: más velocidad y, al final, sin guía sonora.
    const speed: 0.5 | 0.75 | 1 = times === 0 ? 0.75 : 1;
    const withoutGuide = times >= 3;
    const how = withoutGuide ? `en velocidad ${SPEED_LABEL[speed]} y sin guía sonora` : `en velocidad ${SPEED_LABEL[speed]}`;
    const entry: DailyChallenge = { id: `${dateKey}:song:${s.id}`, kind: 'song', songId: s.id, speed, withoutGuide, title: `Toca «${s.title}»`, text: `De principio a fin, ${how}.` };
    candidates.push(entry, entry); // las piezas pesan el doble que los repasos de lección
  }
  for (const l of lessons) {
    candidates.push({ id: `${dateKey}:lesson:${l.id}`, kind: 'lesson', lessonId: l.id, title: `Repasa «${l.title}»`, text: 'Repite la lección entera: lo que se repite, se queda.' });
  }
  if (candidates.length === 0) return null;
  return candidates[hash(dateKey) % candidates.length]!;
}

/** El reto de hoy: el que quedó fijado al empezar el día, o el que toca si aún no se fijó. */
export function todayChallenge(progress: Progress, dateKey: string): DailyChallenge | null {
  return dayLog(progress, dateKey).challenge ?? dailyChallenge(dateKey, progress);
}

/** Fija el reto del día en el registro del día, para que no cambie aunque avances. */
export function pinChallenge(progress: Progress, dateKey: string): Progress {
  const day = dayLog(progress, dateKey);
  if (day.challenge) return progress;
  const c = dailyChallenge(dateKey, progress);
  if (!c) return progress;
  return { ...progress, days: { ...progress.days, [dateKey]: { ...day, challenge: c } } };
}

export function isChallengeDone(progress: Progress, dateKey: string): boolean {
  return dayLog(progress, dateKey).challengeDone === true;
}

/** Marca el reto de hoy como superado y da su premio una sola vez. */
export function completeChallenge(progress: Progress, dateKey: string): { progress: Progress; completed: boolean } {
  const day = dayLog(progress, dateKey);
  if (day.challengeDone) return { progress, completed: false };
  return {
    completed: true,
    progress: {
      ...progress,
      xp: progress.xp + CHALLENGE_FANS,
      picks: progress.picks + CHALLENGE_PICKS,
      days: { ...progress.days, [dateKey]: { ...day, challengeDone: true, xp: day.xp + CHALLENGE_FANS } },
    },
  };
}

/** ¿Esta pieza, tocada así, cumple el reto de hoy? */
export function songMeetsChallenge(c: DailyChallenge | null, songId: string, speed: number, guide: boolean): boolean {
  return !!c && c.kind === 'song' && c.songId === songId && speed >= c.speed && (!c.withoutGuide || !guide);
}

export function lessonMeetsChallenge(c: DailyChallenge | null, lessonId: string): boolean {
  return !!c && c.kind === 'lesson' && c.lessonId === lessonId;
}
