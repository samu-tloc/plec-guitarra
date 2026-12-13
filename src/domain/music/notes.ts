/** Identificadores internos estables: notación internacional con sostenidos. */
export const PITCH_CLASSES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export type PitchClass = (typeof PITCH_CLASSES)[number];

export type ChordNotation = 'both' | 'es' | 'international';

const NATURAL_ES: Record<string, string> = {
  C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si',
};

/** Nombre español de una nota internacional ("C#" → "Do#", largo: "Do sostenido"). */
export function spanishNoteName(note: string, long = false): string {
  const letter = note.charAt(0).toUpperCase();
  const accidental = note.slice(1);
  const base = NATURAL_ES[letter];
  if (!base) throw new Error(`Nota desconocida: ${note}`);
  if (accidental === '#') return long ? `${base} sostenido` : `${base}#`;
  if (accidental === 'b') return long ? `${base} bemol` : `${base}b`;
  if (accidental === '') return base;
  throw new Error(`Alteración desconocida: ${note}`);
}

export const DEFAULT_A4 = 440;
export const A4_MIDI = 69;

export function midiToFrequency(midi: number, a4 = DEFAULT_A4): number {
  return a4 * Math.pow(2, (midi - A4_MIDI) / 12);
}

/** Número MIDI fraccionario (69 = La4). */
export function frequencyToMidi(frequency: number, a4 = DEFAULT_A4): number {
  return A4_MIDI + 12 * Math.log2(frequency / a4);
}

export function centsBetween(frequency: number, reference: number): number {
  return 1200 * Math.log2(frequency / reference);
}

export interface NoteInfo {
  midi: number;
  pitchClass: PitchClass;
  octave: number;
  nameEs: string;
  nameIntl: string;
}

export function midiToNote(midi: number): NoteInfo {
  const rounded = Math.round(midi);
  const pc = PITCH_CLASSES[((rounded % 12) + 12) % 12]!;
  const octave = Math.floor(rounded / 12) - 1;
  return { midi: rounded, pitchClass: pc, octave, nameEs: spanishNoteName(pc), nameIntl: pc };
}

export interface NearestNote extends NoteInfo {
  /** Desviación respecto a la nota más cercana, en cents (-50..50). */
  cents: number;
  targetFrequency: number;
}

export function nearestNote(frequency: number, a4 = DEFAULT_A4): NearestNote {
  const midiFloat = frequencyToMidi(frequency, a4);
  const info = midiToNote(midiFloat);
  const targetFrequency = midiToFrequency(info.midi, a4);
  return { ...info, cents: centsBetween(frequency, targetFrequency), targetFrequency };
}

/** Texto según la preferencia de notación. Por defecto: "Mi · E". */
export function formatNoteName(pc: string, notation: ChordNotation = 'both'): string {
  if (notation === 'es') return spanishNoteName(pc);
  if (notation === 'international') return pc;
  return `${spanishNoteName(pc)} · ${pc}`;
}
