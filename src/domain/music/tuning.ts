import { centsBetween, midiToFrequency, DEFAULT_A4 } from './notes';

export interface GuitarString {
  /** Número de cuerda: 6 = la más gruesa y grave, 1 = la más fina y aguda. */
  number: 1 | 2 | 3 | 4 | 5 | 6;
  midi: number;
  pitchClass: string;
  nameEs: string;
  description: string;
}

/** Afinación estándar EADGBE, de la 6.ª a la 1.ª. */
export const STANDARD_TUNING: readonly GuitarString[] = [
  { number: 6, midi: 40, pitchClass: 'E', nameEs: 'Mi grave', description: 'la más gruesa' },
  { number: 5, midi: 45, pitchClass: 'A', nameEs: 'La', description: 'la segunda más gruesa' },
  { number: 4, midi: 50, pitchClass: 'D', nameEs: 'Re', description: 'la tercera desde arriba' },
  { number: 3, midi: 55, pitchClass: 'G', nameEs: 'Sol', description: 'la tercera desde abajo' },
  { number: 2, midi: 59, pitchClass: 'B', nameEs: 'Si', description: 'la segunda más fina' },
  { number: 1, midi: 64, pitchClass: 'E', nameEs: 'Mi agudo', description: 'la más fina' },
] as const;

export function getString(number: number): GuitarString {
  const s = STANDARD_TUNING.find((x) => x.number === number);
  if (!s) throw new Error(`Cuerda inexistente: ${number}`);
  return s;
}

/** Nota MIDI de una cuerda pisada en un traste (0 = al aire). */
export function midiAt(stringNumber: number, fret: number): number {
  return getString(stringNumber).midi + fret;
}

export interface StringMatch {
  string: GuitarString;
  cents: number;
  targetFrequency: number;
}

/** Cuerda al aire más cercana a una frecuencia (para el afinador). */
export function nearestOpenString(frequency: number, a4 = DEFAULT_A4): StringMatch {
  let best: StringMatch | null = null;
  for (const s of STANDARD_TUNING) {
    const target = midiToFrequency(s.midi, a4);
    const cents = centsBetween(frequency, target);
    if (!best || Math.abs(cents) < Math.abs(best.cents)) best = { string: s, cents, targetFrequency: target };
  }
  return best!;
}

/** Tolerancias del afinador, en cents. */
export const IN_TUNE_CENTS = 5;
export const CLOSE_CENTS = 15;

export type TuneStatus = 'in_tune' | 'close_flat' | 'close_sharp' | 'flat' | 'sharp';

export function tuneStatus(cents: number): TuneStatus {
  if (Math.abs(cents) <= IN_TUNE_CENTS) return 'in_tune';
  if (Math.abs(cents) <= CLOSE_CENTS) return cents < 0 ? 'close_flat' : 'close_sharp';
  return cents < 0 ? 'flat' : 'sharp';
}
