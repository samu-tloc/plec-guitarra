/** Reglas de gamificación centralizadas (fáciles de ajustar). */
export const STREAK_MIN_ACTIVE_SECONDS = 180; // 3 minutos de práctica activa
export const STREAK_MIN_LESSONS = 1;
/** Límite diario de práctica libre que cuenta para el objetivo (evita inflarlo dejando el metrónomo encendido). */
export const FREE_PRACTICE_DAILY_CAP_SECONDS = 60 * 60;
/** Una lección solo da XP la primera vez. */
export const REPEAT_LESSON_XP = 0;

/* ---------- Gira: púas y fans (ver tour.ts) ---------- */
export const PICKS_FIRST_LESSON = 10;
export const PICKS_REPEAT_LESSON = 3;
export const PICKS_SONG_PLAYTHROUGH = 2;
/** Tope diario de púas por repasos y piezas, para que no compense «farmear». */
export const PICKS_DAILY_PRACTICE_CAP = 15;
export const DAILY_GOAL_FANS = 5;
export const DAILY_GOAL_PICKS = 5;
export const STREAK_MILESTONES: Array<{ days: number; picks: number }> = [
  { days: 3, picks: 15 },
  { days: 7, picks: 30 },
  { days: 14, picks: 60 },
  { days: 30, picks: 120 },
];

