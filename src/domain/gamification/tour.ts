/**
 * «Tu gira»: la capa de juego.
 * - Fans (campo `xp` del progreso): público que ganas tocando. Te llevan de local en local.
 * - Locales: cada uno se alcanza con un número de fans y regala un accesorio para Plec.
 * - Púas: monedas que ganas practicando y que se gastan en la tienda de accesorios de Plec.
 *
 * Todo es local y determinista: nada se marca como acertado sin evidencia; las recompensas
 * premian práctica hecha (lecciones completadas, minutos activos, racha), no aciertos inventados.
 */
import { pinChallenge } from './challenge';
import type { Progress } from '../../types/models';
import { dayLog } from './progress';

export type AccessorySlot = 'eyes' | 'head';

export interface Accessory {
  id: string;
  name: string;
  slot: AccessorySlot;
  /** Precio en púas en la tienda. */
  price: number;
}

export const ACCESSORIES: Accessory[] = [
  { id: 'sunglasses', name: 'Gafas de sol', slot: 'eyes', price: 40 },
  { id: 'bandana', name: 'Pañuelo rojo', slot: 'head', price: 30 },
  { id: 'hat', name: 'Sombrero', slot: 'head', price: 60 },
  { id: 'headphones', name: 'Cascos', slot: 'head', price: 90 },
];

export const getAccessory = (id: string) => ACCESSORIES.find((a) => a.id === id);

export interface Venue {
  id: string;
  name: string;
  /** Fans necesarios para llegar. */
  fans: number;
  /** Accesorio que se regala al llegar. */
  giftAccessoryId?: string;
}

export const VENUES: Venue[] = [
  { id: 'garage', name: 'El garaje', fans: 0 },
  { id: 'bar', name: 'Bar del barrio', fans: 40, giftAccessoryId: 'sunglasses' },
  { id: 'club', name: 'Sala pequeña', fans: 100, giftAccessoryId: 'bandana' },
  { id: 'festival', name: 'Festival local', fans: 250, giftAccessoryId: 'hat' },
  { id: 'stage', name: 'Gran escenario', fans: 500, giftAccessoryId: 'headphones' },
];

export function venueIndex(fans: number): number {
  let idx = 0;
  VENUES.forEach((v, i) => {
    if (fans >= v.fans) idx = i;
  });
  return idx;
}

export function currentVenue(fans: number): Venue {
  return VENUES[venueIndex(fans)]!;
}

export function nextVenue(fans: number): Venue | null {
  return VENUES[venueIndex(fans) + 1] ?? null;
}

/** Avance hacia el siguiente local (0–1). 1 si ya estás en el último. */
export function venueProgress(fans: number): number {
  const cur = currentVenue(fans);
  const nxt = nextVenue(fans);
  if (!nxt) return 1;
  return Math.min(1, (fans - cur.fans) / (nxt.fans - cur.fans));
}

import {
  DAILY_GOAL_FANS,
  DAILY_GOAL_PICKS,
  PICKS_DAILY_PRACTICE_CAP,
  STREAK_MILESTONES,
} from './rules';
export {
  DAILY_GOAL_FANS,
  DAILY_GOAL_PICKS,
  PICKS_DAILY_PRACTICE_CAP,
  PICKS_FIRST_LESSON,
  PICKS_REPEAT_LESSON,
  PICKS_SONG_PLAYTHROUGH,
  STREAK_MILESTONES,
} from './rules';

export type RewardEvent =
  | { kind: 'venue'; venueId: string }
  | { kind: 'gift'; accessoryId: string }
  | { kind: 'daily_goal'; fans: number; picks: number }
  | { kind: 'streak'; days: number; picks: number }
  | { kind: 'challenge'; fans: number; picks: number };

/** Añade púas de práctica respetando el tope diario. */
export function addPracticePicks(progress: Progress, today: string, amount: number): { progress: Progress; gained: number } {
  const day = dayLog(progress, today);
  const used = day.practicePicks ?? 0;
  const gained = Math.max(0, Math.min(amount, PICKS_DAILY_PRACTICE_CAP - used));
  if (gained === 0) return { progress, gained: 0 };
  return {
    gained,
    progress: {
      ...progress,
      picks: progress.picks + gained,
      days: { ...progress.days, [today]: { ...day, practicePicks: used + gained } },
    },
  };
}

/**
 * Aplica las recompensas que dependen del estado: objetivo diario, hitos de racha y llegada a locales.
 * Idempotente: llamarla dos veces seguidas no da nada nuevo.
 */
export function settleRewards(progress: Progress, today: string, goalMinutes: number): { progress: Progress; events: RewardEvent[] } {
  const events: RewardEvent[] = [];
  let p = pinChallenge(progress, today);

  const day = dayLog(p, today);
  if (!day.goalBonus && day.activeSeconds >= goalMinutes * 60) {
    p = {
      ...p,
      xp: p.xp + DAILY_GOAL_FANS,
      picks: p.picks + DAILY_GOAL_PICKS,
      days: { ...p.days, [today]: { ...day, goalBonus: true, xp: day.xp + DAILY_GOAL_FANS } },
    };
    events.push({ kind: 'daily_goal', fans: DAILY_GOAL_FANS, picks: DAILY_GOAL_PICKS });
  }

  for (const m of STREAK_MILESTONES) {
    if (p.currentStreak >= m.days && !p.streakMilestones.includes(m.days)) {
      p = { ...p, picks: p.picks + m.picks, streakMilestones: [...p.streakMilestones, m.days] };
      events.push({ kind: 'streak', days: m.days, picks: m.picks });
    }
  }

  const reached = VENUES.slice(0, venueIndex(p.xp) + 1);
  for (const v of reached) {
    if (v.fans === 0 || p.venuesReached.includes(v.id)) continue;
    p = { ...p, venuesReached: [...p.venuesReached, v.id] };
    events.push({ kind: 'venue', venueId: v.id });
    if (v.giftAccessoryId && !p.accessoriesOwned.includes(v.giftAccessoryId)) {
      p = { ...p, accessoriesOwned: [...p.accessoriesOwned, v.giftAccessoryId] };
      events.push({ kind: 'gift', accessoryId: v.giftAccessoryId });
    }
  }
  return { progress: p, events };
}

export type BuyResult = { ok: true; progress: Progress } | { ok: false; reason: 'owned' | 'not_enough' | 'unknown' };

export function buyAccessory(progress: Progress, id: string): BuyResult {
  const a = getAccessory(id);
  if (!a) return { ok: false, reason: 'unknown' };
  if (progress.accessoriesOwned.includes(id)) return { ok: false, reason: 'owned' };
  if (progress.picks < a.price) return { ok: false, reason: 'not_enough' };
  return { ok: true, progress: { ...progress, picks: progress.picks - a.price, accessoriesOwned: [...progress.accessoriesOwned, id] } };
}

/** Pone o quita un accesorio. Solo uno por hueco (ojos, cabeza). */
export function toggleAccessory(progress: Progress, id: string): Progress {
  const a = getAccessory(id);
  if (!a || !progress.accessoriesOwned.includes(id)) return progress;
  const equipped = { ...progress.accessoriesEquipped };
  if (equipped[a.slot] === id) delete equipped[a.slot];
  else equipped[a.slot] = id;
  return { ...progress, accessoriesEquipped: equipped };
}

export function equippedList(progress: Progress): string[] {
  return Object.values(progress.accessoriesEquipped).filter((x): x is string => typeof x === 'string');
}
