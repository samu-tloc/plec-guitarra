import { spanishNoteName, type ChordNotation } from './notes';

export type ChordQuality = 'major' | 'minor' | 'dominant7' | 'power';

/** Posición por cuerda, de la 6.ª a la 1.ª: número de traste, 0 = al aire, 'x' = no se toca. */
export type FretPosition = number | 'x';

export interface ChordShape {
  id: string;
  root: string;
  quality: ChordQuality;
  frets: [FretPosition, FretPosition, FretPosition, FretPosition, FretPosition, FretPosition];
  /** Dedo de la mano que pisa (1 índice, 2 medio, 3 anular, 4 meñique), null si no se pisa. */
  fingers: [number | null, number | null, number | null, number | null, number | null, number | null];
  notes: string[];
  tips: string[];
  commonMistakes: string[];
}

const QUALITY_ES: Record<ChordQuality, string> = {
  major: 'mayor',
  minor: 'menor',
  dominant7: 'séptima',
  power: 'quinta (power chord)',
};

const QUALITY_SUFFIX: Record<ChordQuality, string> = { major: '', minor: 'm', dominant7: '7', power: '5' };

export function chordIntlName(root: string, quality: ChordQuality): string {
  return `${root}${QUALITY_SUFFIX[quality]}`;
}

export function chordSpanishName(root: string, quality: ChordQuality): string {
  return `${spanishNoteName(root, true)} ${QUALITY_ES[quality]}`;
}

export function formatChordName(chord: Pick<ChordShape, 'root' | 'quality'>, notation: ChordNotation = 'both'): string {
  const es = chordSpanishName(chord.root, chord.quality);
  const intl = chordIntlName(chord.root, chord.quality);
  if (notation === 'es') return es;
  if (notation === 'international') return intl;
  return `${es} · ${intl}`;
}

export const FINGER_NAMES: Record<number, string> = { 1: 'índice', 2: 'medio', 3: 'anular', 4: 'meñique' };
