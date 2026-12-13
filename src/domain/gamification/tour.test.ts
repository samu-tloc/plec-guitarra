import { describe, expect, it } from 'vitest';
import { EMPTY_PROGRESS, type Progress } from '../../types/models';
import { addPracticePicks, buyAccessory, currentVenue, nextVenue, settleRewards, toggleAccessory, venueProgress } from './tour';
import { completeLesson } from './progress';

const today = '2026-12-13';

describe('gira: locales', () => {
  it('calcula local actual, siguiente y avance', () => {
    expect(currentVenue(0).id).toBe('garage');
    expect(nextVenue(0)?.id).toBe('bar');
    expect(venueProgress(20)).toBeCloseTo(0.5);
    expect(currentVenue(40).id).toBe('bar');
    expect(nextVenue(10_000)).toBeNull();
    expect(venueProgress(10_000)).toBe(1);
  });

  it('al llegar a un local se regala su accesorio una sola vez', () => {
    const p: Progress = { ...EMPTY_PROGRESS, xp: 45 };
    const a = settleRewards(p, today, 10);
    expect(a.events).toEqual([{ kind: 'venue', venueId: 'bar' }, { kind: 'gift', accessoryId: 'sunglasses' }]);
    expect(a.progress.accessoriesOwned).toEqual(['sunglasses']);
    const b = settleRewards(a.progress, today, 10);
    expect(b.events).toEqual([]);
  });
});

describe('gira: púas', () => {
  it('la primera vez que completas una lección da 10 púas; los repasos, 3 con tope diario', () => {
    const base = { lessonId: 'l1', xp: 10, skills: [], audioVerifiedSteps: 0, now: new Date('2026-12-13T10:00:00Z'), today };
    let r = completeLesson(EMPTY_PROGRESS, base);
    expect(r.picksGained).toBe(10);
    let p = r.progress;
    let repeats = 0;
    for (let i = 0; i < 10; i++) {
      r = completeLesson(p, base);
      repeats += r.picksGained;
      p = r.progress;
    }
    expect(repeats).toBe(15);
    expect(p.picks).toBe(25);
  });

  it('las piezas suman púas dentro del mismo tope', () => {
    let p = EMPTY_PROGRESS;
    let total = 0;
    for (let i = 0; i < 20; i++) {
      const r = addPracticePicks(p, today, 2);
      total += r.gained;
      p = r.progress;
    }
    expect(total).toBe(15);
  });

  it('cumplir el objetivo diario da fans y púas una vez al día', () => {
    const p: Progress = { ...EMPTY_PROGRESS, days: { [today]: { activeSeconds: 600, lessonsCompleted: 0, xp: 0 } } };
    const a = settleRewards(p, today, 10);
    expect(a.events).toContainEqual({ kind: 'daily_goal', fans: 5, picks: 5 });
    expect(a.progress.xp).toBe(5);
    expect(settleRewards(a.progress, today, 10).events).toEqual([]);
  });

  it('los hitos de racha se premian una vez', () => {
    const p: Progress = { ...EMPTY_PROGRESS, currentStreak: 7 };
    const a = settleRewards(p, today, 10);
    expect(a.progress.picks).toBe(45);
    expect(settleRewards(a.progress, today, 10).progress.picks).toBe(45);
  });
});

describe('tienda de Plec', () => {
  it('compra si hay púas suficientes y equipa un accesorio por hueco', () => {
    expect(buyAccessory({ ...EMPTY_PROGRESS, picks: 10 }, 'hat')).toEqual({ ok: false, reason: 'not_enough' });
    const r = buyAccessory({ ...EMPTY_PROGRESS, picks: 100 }, 'hat');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.progress.picks).toBe(40);
    expect(buyAccessory(r.progress, 'hat')).toEqual({ ok: false, reason: 'owned' });
    let p = toggleAccessory(r.progress, 'hat');
    expect(p.accessoriesEquipped.head).toBe('hat');
    p = toggleAccessory(p, 'hat');
    expect(p.accessoriesEquipped.head).toBeUndefined();
    expect(toggleAccessory(p, 'bandana')).toBe(p); // no lo tiene
  });
});
