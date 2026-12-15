import type { ChordShape } from '../../domain/music/chords';
import { midiAt } from '../../domain/music/tuning';

/** Acordes abiertos. Frets de la 6.ª a la 1.ª cuerda. */
export const CHORDS: ChordShape[] = [
  {
    id: 'Em', root: 'E', quality: 'minor',
    frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null], notes: ['E', 'G', 'B'],
    tips: ['Se tocan las seis cuerdas.', 'Dedo medio en la 5.ª cuerda y anular en la 4.ª, ambos en el traste 2.', 'Apoya la yema, justo detrás del traste metálico.'],
    commonMistakes: ['Tocar la cuerda de al lado con la parte blanda del dedo y apagarla.', 'Pisar encima del traste metálico en vez de justo detrás.'],
  },
  {
    id: 'Am', root: 'A', quality: 'minor',
    frets: ['x', 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null], notes: ['A', 'C', 'E'],
    tips: ['No toques la 6.ª cuerda.', 'El índice va en el traste 1 de la 2.ª cuerda.'],
    commonMistakes: ['Rasguear también la 6.ª cuerda.', 'Apagar la 1.ª cuerda con la palma.'],
  },
  {
    id: 'E', root: 'E', quality: 'major',
    frets: [0, 2, 2, 1, 0, 0], fingers: [null, 2, 3, 1, null, null], notes: ['E', 'G#', 'B'],
    tips: ['Es Mi menor más el índice en el traste 1 de la 3.ª cuerda.'],
    commonMistakes: ['El índice apaga la 2.ª cuerda.'],
  },
  {
    id: 'A', root: 'A', quality: 'major',
    frets: ['x', 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null], notes: ['A', 'C#', 'E'],
    tips: ['Tres dedos juntos en el traste 2.', 'No toques la 6.ª cuerda.'],
    commonMistakes: ['Los dedos no caben y alguno apaga la 1.ª cuerda.'],
  },
  {
    id: 'D', root: 'D', quality: 'major',
    frets: ['x', 'x', 0, 2, 3, 2], fingers: [null, null, null, 1, 3, 2], notes: ['D', 'F#', 'A'],
    tips: ['Solo se tocan las cuatro cuerdas más finas.'],
    commonMistakes: ['Rasguear las cuerdas 6 y 5.'],
  },
  {
    id: 'C', root: 'C', quality: 'major',
    frets: ['x', 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null], notes: ['C', 'E', 'G'],
    tips: ['Los dedos forman una escalera descendente.'],
    commonMistakes: ['El anular apaga la 4.ª cuerda.'],
  },
  {
    id: 'G', root: 'G', quality: 'major',
    frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, null, null, null, 3], notes: ['G', 'B', 'D'],
    tips: ['Se tocan las seis cuerdas.'],
    commonMistakes: ['El dedo de la 6.ª cuerda roza la 5.ª.'],
  },
];

export function getChord(id: string): ChordShape {
  const c = CHORDS.find((x) => x.id === id);
  if (!c) throw new Error(`Acorde desconocido: ${id}`);
  return c;
}

/** Notas MIDI que suenan al rasguear el acorde (de grave a agudo). */
export function chordMidis(chord: ChordShape): number[] {
  return chord.frets.flatMap((f, i) => (f === 'x' ? [] : [midiAt(6 - i, f)]));
}

/** En qué lección se aprende cada acorde (las que aún no existen indican la fase). */
export const CHORD_LESSON: Record<string, string> = {
  Em: 'lesson_0005',
  Am: 'lesson_0006',
};
