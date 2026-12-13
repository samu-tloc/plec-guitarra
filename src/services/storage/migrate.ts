import { DEFAULT_SETTINGS, EMPTY_PROGRESS, SCHEMA_VERSION, type Progress, type UserSettings } from '../../types/models';
import { getAccessory } from '../../domain/gamification/tour';
import { PICKS_FIRST_LESSON, STREAK_MILESTONES } from '../../domain/gamification/rules';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : d);
const strArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/**
 * Lleva cualquier progreso guardado (v1 o v2) al formato actual SIN perder nada.
 * v1 → v2: conserva lecciones, habilidades, fans (XP), racha, días y piezas; añade púas con
 * crédito retroactivo (por lecciones completadas y por hitos de racha ya alcanzados).
 * Los locales se dejan sin marcar para que la app entregue sus regalos al abrirse.
 */
export function migrateProgress(raw: unknown): Progress {
  if (!isObj(raw)) return { ...EMPTY_PROGRESS };
  const base: Progress = {
    ...EMPTY_PROGRESS,
    ...(raw as Partial<Progress>),
    lessons: isObj(raw.lessons) ? (raw.lessons as Progress['lessons']) : {},
    skills: isObj(raw.skills) ? (raw.skills as Progress['skills']) : {},
    days: isObj(raw.days) ? (raw.days as Progress['days']) : {},
    songsPracticed: isObj(raw.songsPracticed) ? (raw.songsPracticed as Progress['songsPracticed']) : {},
    xp: num(raw.xp),
    currentStreak: num(raw.currentStreak),
    longestStreak: num(raw.longestStreak),
    schemaVersion: SCHEMA_VERSION,
  };
  const version = num(raw.schemaVersion, 1);
  if (version < 2) {
    const lessonsDone = Object.keys(base.lessons).length;
    const reachedMilestones = STREAK_MILESTONES.filter((m) => base.longestStreak >= m.days);
    return {
      ...base,
      picks: lessonsDone * PICKS_FIRST_LESSON + reachedMilestones.reduce((a, m) => a + m.picks, 0),
      accessoriesOwned: [],
      accessoriesEquipped: {},
      venuesReached: [],
      streakMilestones: reachedMilestones.map((m) => m.days),
    };
  }
  const owned = strArr(raw.accessoriesOwned).filter((id) => getAccessory(id));
  const eq = isObj(raw.accessoriesEquipped) ? raw.accessoriesEquipped : {};
  const equipped: Progress['accessoriesEquipped'] = {};
  for (const slot of ['eyes', 'head'] as const) {
    const id = eq[slot];
    if (typeof id === 'string' && owned.includes(id) && getAccessory(id)?.slot === slot) equipped[slot] = id;
  }
  return {
    ...base,
    picks: num(raw.picks),
    accessoriesOwned: owned,
    accessoriesEquipped: equipped,
    venuesReached: strArr(raw.venuesReached),
    streakMilestones: Array.isArray(raw.streakMilestones) ? raw.streakMilestones.filter((x): x is number => typeof x === 'number') : [],
  };
}

export function migrateSettings(raw: unknown): UserSettings {
  if (!isObj(raw)) return { ...DEFAULT_SETTINGS };
  return { ...DEFAULT_SETTINGS, ...(raw as Partial<UserSettings>), schemaVersion: SCHEMA_VERSION };
}
