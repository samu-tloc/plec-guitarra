import { describe, expect, it } from 'vitest';
import { EMPTY_PROGRESS } from '../../types/models';
import { addPracticeSeconds, completeLesson, dailyGoalRatio, visibleStreak } from './progress';
import { daysBetween, localDateKey } from './dates';
import { FREE_PRACTICE_DAILY_CAP_SECONDS } from './rules';

const lesson = (today: string, id = 'lesson_0001') => ({
  lessonId: id,
  xp: 10,
  skills: [{ id: 'single_notes', state: 'verified' as const }],
  audioVerifiedSteps: 1,
  now: new Date(`${today}T10:00:00`),
  today,
});

describe('XP', () => {
  it('se concede solo la primera vez que se completa una lección', () => {
    const r1 = completeLesson(EMPTY_PROGRESS, lesson('2026-12-13'));
    expect(r1.xpGained).toBe(10);
    expect(r1.firstTime).toBe(true);
    const r2 = completeLesson(r1.progress, lesson('2026-12-13'));
    expect(r2.xpGained).toBe(0);
    expect(r2.progress.xp).toBe(10);
    expect(r2.progress.lessons.lesson_0001!.timesCompleted).toBe(2);
  });
  it('nunca baja el estado de una habilidad', () => {
    const r1 = completeLesson(EMPTY_PROGRESS, lesson('2026-12-13'));
    const r2 = completeLesson(r1.progress, { ...lesson('2026-12-13'), skills: [{ id: 'single_notes', state: 'seen' }] });
    expect(r2.progress.skills.single_notes).toBe('verified');
  });
});

describe('racha', () => {
  it('empieza en 1 y sube con días consecutivos', () => {
    let p = completeLesson(EMPTY_PROGRESS, lesson('2026-12-13')).progress;
    expect(p.currentStreak).toBe(1);
    p = completeLesson(p, lesson('2026-12-14', 'lesson_0002')).progress;
    expect(p.currentStreak).toBe(2);
  });
  it('no cuenta dos veces el mismo día', () => {
    let p = completeLesson(EMPTY_PROGRESS, lesson('2026-12-13')).progress;
    p = addPracticeSeconds(p, '2026-12-13', 600);
    p = completeLesson(p, lesson('2026-12-13', 'lesson_0002')).progress;
    expect(p.currentStreak).toBe(1);
  });
  it('se reinicia si se salta un día', () => {
    let p = completeLesson(EMPTY_PROGRESS, lesson('2026-12-13')).progress;
    expect(visibleStreak(p, '2026-12-15')).toBe(0);
    p = completeLesson(p, lesson('2026-12-15', 'lesson_0002')).progress;
    expect(p.currentStreak).toBe(1);
    expect(p.longestStreak).toBe(1);
  });
  it('requiere 3 minutos de práctica o una lección', () => {
    let p = addPracticeSeconds(EMPTY_PROGRESS, '2026-12-13', 120);
    expect(p.currentStreak).toBe(0);
    p = addPracticeSeconds(p, '2026-12-13', 60);
    expect(p.currentStreak).toBe(1);
  });
  it('cruza bien la medianoche y el cambio de mes/año', () => {
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2); // cambio de hora en España
    expect(localDateKey(new Date(2026, 11, 13, 23, 59))).toBe('2026-12-13');
    expect(localDateKey(new Date(2026, 11, 14, 0, 1))).toBe('2026-12-14');
  });
});

describe('objetivo diario', () => {
  it('calcula el progreso y limita la práctica libre', () => {
    const p = addPracticeSeconds(EMPTY_PROGRESS, '2026-12-13', 300);
    expect(dailyGoalRatio(p, '2026-12-13', 10)).toBeCloseTo(0.5);
    const big = addPracticeSeconds(EMPTY_PROGRESS, '2026-12-13', 99999);
    expect(big.days['2026-12-13']!.activeSeconds).toBe(FREE_PRACTICE_DAILY_CAP_SECONDS);
  });
});
