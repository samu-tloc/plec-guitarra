import { describe, expect, it } from 'vitest';
import { EMPTY_PROGRESS, type Progress } from '../../types/models';
import { CHALLENGE_FANS, CHALLENGE_PICKS, completeChallenge, dailyChallenge, isChallengeDone, lessonMeetsChallenge, pinChallenge, songMeetsChallenge, todayChallenge } from './challenge';
import { settleRewards } from './tour';

const rec = { firstCompletedAt: '2026-12-01T10:00:00Z', timesCompleted: 1, audioVerifiedSteps: 0 };
const withLessons = (n: number): Progress => ({
  ...EMPTY_PROGRESS,
  lessons: Object.fromEntries(Array.from({ length: n }, (_, i) => [`lesson_000${i + 1}`, rec])),
});

describe('reto del día', () => {
  it('sin lecciones hechas no hay reto', () => {
    expect(dailyChallenge('2026-12-15', EMPTY_PROGRESS)).toBeNull();
  });

  it('es el mismo durante todo el día y cambia de un día a otro', () => {
    const p = withLessons(9);
    expect(dailyChallenge('2026-12-15', p)).toEqual(dailyChallenge('2026-12-15', p));
    const week = new Set(['10', '11', '12', '13', '14', '15', '16'].map((d) => dailyChallenge(`2026-12-${d}`, p)!.id.split(':').slice(1).join(':')));
    expect(week.size).toBeGreaterThan(2);
  });

  it('solo propone cosas ya desbloqueadas', () => {
    const p = withLessons(4);
    for (let d = 1; d <= 28; d++) {
      const c = dailyChallenge(`2026-02-${String(d).padStart(2, '0')}`, p)!;
      if (c.kind === 'song') expect(['song_original_001', 'song_original_002']).toContain(c.songId);
      else expect(Object.keys(p.lessons)).toContain(c.lessonId);
    }
  });

  it('se fija al abrir el día: aunque avances, el reto no cambia', () => {
    const day = '2026-12-15';
    const pinned = pinChallenge(withLessons(4), day);
    const before = todayChallenge(pinned, day);
    const later = { ...pinned, lessons: withLessons(9).lessons };
    expect(todayChallenge(later, day)).toEqual(before);
    expect(settleRewards(withLessons(4), day, 10).progress.days[day]?.challenge).toEqual(before);
  });

  it('el premio se da una sola vez', () => {
    const day = '2026-12-15';
    const first = completeChallenge(withLessons(3), day);
    expect(first.completed).toBe(true);
    expect(first.progress.picks).toBe(CHALLENGE_PICKS);
    expect(first.progress.xp).toBe(CHALLENGE_FANS);
    expect(isChallengeDone(first.progress, day)).toBe(true);
    const again = completeChallenge(first.progress, day);
    expect(again.completed).toBe(false);
    expect(again.progress).toBe(first.progress);
  });

  it('una pieza cumple el reto solo a la velocidad pedida (y sin guía si se pide)', () => {
    const c = { id: 'x', kind: 'song' as const, songId: 's', speed: 0.75 as const, withoutGuide: true, title: '', text: '' };
    expect(songMeetsChallenge(c, 's', 0.5, false)).toBe(false);
    expect(songMeetsChallenge(c, 's', 0.75, true)).toBe(false);
    expect(songMeetsChallenge(c, 's', 1, false)).toBe(true);
    expect(songMeetsChallenge(c, 'otra', 1, false)).toBe(false);
    expect(lessonMeetsChallenge(c, 's')).toBe(false);
  });
});
