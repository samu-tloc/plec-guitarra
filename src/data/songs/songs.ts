import type { Song } from '../../types/content';
import type { TabBar } from '../../domain/music/tablature';

const ORIGINAL_NOTE = 'Composición original creada para esta app. Puede mostrarse y tocarse dentro de la app.';

const q = (beat: number, string: number, fret = 0, duration = 1) => ({ kind: 'note' as const, beat, duration, string, fret });
const m = (beat: number) => ({ kind: 'mute_strum' as const, beat, duration: 1, direction: 'down' as const });
const c = (beat: number, chordId: string, duration = 1) => ({ kind: 'chord_strum' as const, beat, duration, chordId, direction: 'down' as const });

const paseo: TabBar[] = [
  { events: [q(0, 6), q(1, 6), q(2, 5), q(3, 5)] },
  { events: [q(0, 4), q(1, 4), q(2, 3), q(3, 3)] },
  { events: [q(0, 2), q(1, 2), q(2, 1), q(3, 1)] },
  { events: [q(0, 6, 0, 4)] },
];

const amanecerBar = (string: number): TabBar => ({ events: [q(0, string), m(1), m(2), m(3)] });
const amanecer: TabBar[] = [
  amanecerBar(6), amanecerBar(5), amanecerBar(6), amanecerBar(5),
  amanecerBar(6), amanecerBar(5), amanecerBar(5), { events: [q(0, 6, 0, 4)] },
];

const emBar: TabBar = { events: [c(0, 'Em'), c(1, 'Em'), c(2, 'Em'), c(3, 'Em')] };
const primeraLuz: TabBar[] = [
  emBar, emBar, emBar, emBar, emBar, emBar,
  { events: [c(0, 'Em', 2), c(2, 'Em', 2)] },
  { events: [c(0, 'Em', 4)] },
];

export const SONGS: Song[] = [
  {
    id: 'song_original_001',
    title: 'Paseo por las cuerdas',
    artist: 'Original de la app',
    isOriginal: true,
    rightsStatus: 'original',
    rightsNote: ORIGINAL_NOTE,
    difficulty: 1,
    tuningId: 'standard_e',
    tempoBpm: 70,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    skillsRequired: ['single_notes', 'tablature_basics'],
    description: 'Un paseo por las seis cuerdas al aire, de la más grave a la más aguda. Sin pisar nada con la mano izquierda.',
    howToPlay: ['Toca cada cuerda dos veces con la púa hacia abajo.', 'Sigue el clic: una nota por clic.', 'Al final, deja sonar la 6.ª cuerda durante cuatro clics.'],
    bars: paseo,
    embeddedContentAllowed: true,
    unlockedByLessonId: 'lesson_0003',
  },
  {
    id: 'song_original_002',
    title: 'Amanecer en Mi',
    artist: 'Original de la app',
    isOriginal: true,
    rightsStatus: 'original',
    rightsNote: ORIGINAL_NOTE,
    difficulty: 1,
    tuningId: 'standard_e',
    tempoBpm: 70,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    skillsRequired: ['single_notes', 'muted_strum', 'steady_pulse'],
    description: 'Tu primer acompañamiento: una nota grave en el «UNO» y tres rasgueos apagados que marcan el ritmo.',
    howToPlay: ['En el pulso 1, toca la cuerda indicada al aire (6.ª o 5.ª).', 'En los pulsos 2, 3 y 4, apoya la mano izquierda sobre las cuerdas y rasguea: suena «chk».', 'Al final, deja sonar la 6.ª cuerda.'],
    bars: amanecer,
    embeddedContentAllowed: true,
    unlockedByLessonId: 'lesson_0004',
  },
  {
    id: 'song_original_003',
    title: 'Primera luz',
    artist: 'Original de la app',
    isOriginal: true,
    rightsStatus: 'original',
    rightsNote: ORIGINAL_NOTE,
    difficulty: 1,
    tuningId: 'standard_e',
    tempoBpm: 60,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    skillsRequired: ['chord_Em', 'steady_pulse'],
    description: 'Una pieza tranquila con un solo acorde, Mi menor (Em). Cuatro rasgueos por compás y un final que respira.',
    howToPlay: ['Mantén la forma de Mi menor (Em) toda la pieza.', 'Rasguea hacia abajo en cada clic.', 'En el compás 7, rasguea solo en los pulsos 1 y 3; en el 8, una vez y deja sonar.'],
    bars: primeraLuz,
    embeddedContentAllowed: true,
    unlockedByLessonId: 'lesson_0005',
  },
];

export function getSong(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id);
}
