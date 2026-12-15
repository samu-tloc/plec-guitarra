import type { Song } from '../../types/content';
import type { MelodyNote, TabBar } from '../../domain/music/tablature';

const ORIGINAL_NOTE = 'Composición original creada para esta app. Puede mostrarse y tocarse dentro de la app.';

const q = (beat: number, string: number, fret = 0, duration = 1) => ({ kind: 'note' as const, beat, duration, string, fret });
const m = (beat: number) => ({ kind: 'mute_strum' as const, beat, duration: 1, direction: 'down' as const });
const c = (beat: number, chordId: string, duration = 1) => ({ kind: 'chord_strum' as const, beat, duration, chordId, direction: 'down' as const });
/** Rasgueo hacia arriba (normalmente en el «y», entre dos clics). */
const u = (beat: number, chordId: string, duration = 0.5) => ({ kind: 'chord_strum' as const, beat, duration, chordId, direction: 'up' as const });
const mu = (beat: number) => ({ kind: 'mute_strum' as const, beat, duration: 0.5, direction: 'up' as const });
const md = (beat: number) => ({ kind: 'mute_strum' as const, beat, duration: 0.5, direction: 'down' as const });
const fourDown = (chordId: string): TabBar => ({ events: [0, 1, 2, 3].map((b) => c(b, chordId)) });
/** Abajo · abajo-arriba · abajo · abajo-arriba («1, 2 y, 3, 4 y»). */
const swing = (chordId: string): TabBar => ({ events: [c(0, chordId), c(1, chordId, 0.5), u(1.5, chordId), c(2, chordId), c(3, chordId, 0.5), u(3.5, chordId)] });
/** Tres rasgueos y un pulso libre para cambiar de acorde con calma. */
const threeAndChange = (chordId: string): TabBar => ({ events: [c(0, chordId), c(1, chordId), c(2, chordId, 2)] });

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

const lunaDeLa: TabBar[] = [
  fourDown('Am'), fourDown('Am'), fourDown('Am'), fourDown('Am'),
  { events: [c(0, 'Am', 2), c(2, 'Am', 2)] }, fourDown('Am'),
  { events: [c(0, 'Am', 2), c(2, 'Am', 2)] }, { events: [c(0, 'Am', 4)] },
];

const dosCaminos: TabBar[] = [
  threeAndChange('Em'), threeAndChange('Am'), threeAndChange('Em'), threeAndChange('Am'),
  fourDown('Em'), fourDown('Am'), fourDown('Em'), { events: [c(0, 'Am', 4)] },
];

const vaivenMuted: TabBar = { events: [md(0), mu(0.5), md(1), mu(1.5), md(2), mu(2.5), md(3), mu(3.5)] };
const vaiven: TabBar[] = [
  vaivenMuted, vaivenMuted, swing('Em'), swing('Em'),
  swing('Am'), swing('Am'), swing('Em'), { events: [c(0, 'Em', 4)] },
];

/**
 * «Drunken Sailor», saloma marinera tradicional anónima (siglo XIX).
 * Arreglo propio en La menor con solo Am y Em: la versión habitual usa también
 * Sol (G) en el segundo verso; aquí se sustituye por Em, que comparte notas.
 */
const SAILOR_VERSE = ['What shall we do with a', 'drunken sailor,', 'What shall we do with a', 'drunken sailor,', 'What shall we do with a', 'drunken sailor,', 'Early in the', 'morning?'];
const SAILOR_CHORUS = ['Way hay and', 'up she rises,', 'Way hay and', 'up she rises,', 'Way hay and', 'up she rises,', 'Early in the', 'morning!'];
const SAILOR_CHORDS = ['Am', 'Am', 'Em', 'Em', 'Am', 'Am', 'Em', 'Am'];
const marinero: TabBar[] = [
  ...SAILOR_CHORDS.map((ch, i) => ({ ...fourDown(ch), lyric: SAILOR_VERSE[i] })),
  ...SAILOR_CHORDS.map((ch, i) => ({ ...fourDown(ch), lyric: SAILOR_CHORUS[i] })),
  { events: [c(0, 'Am', 4)] },
];

// Melodía (MIDI) en La menor. Cada frase ocupa dos compases de 4 pulsos.
type Phrase = Array<[number, number, number]>; // [pulso dentro de la frase, duración, nota MIDI]
const verseLine = (rep: number, a: number, b: number, c2: number, d: number): Phrase => [
  [0, 1, rep], [1, 0.5, rep], [1.5, 0.5, rep], [2, 1, rep], [3, 0.5, rep], [3.5, 0.5, rep],
  [4, 1, a], [5, 1, b], [6, 1, c2], [7, 1, d],
];
const chorusLine = (rep: number, a: number, b: number, c2: number): Phrase => [
  [0, 2, rep], [2, 2, rep], [4, 1, rep], [5, 1, a], [6, 1, b], [7, 1, c2],
];
const ending: Phrase = [[0, 1, 67], [1, 1, 64], [2, 1, 62], [3, 1, 59], [4, 2, 57], [6, 2, 57]];
const phrasesToMelody = (phrases: Phrase[], startBeat: number): MelodyNote[] =>
  phrases.flatMap((ph, i) => ph.map(([b, duration, midi]) => ({ beat: startBeat + i * 8 + b, duration, midi })));
const marineroMelody: MelodyNote[] = [
  ...phrasesToMelody([verseLine(64, 64, 69, 72, 76), verseLine(62, 62, 67, 71, 74), verseLine(64, 64, 66, 67, 69), ending], 0),
  ...phrasesToMelody([chorusLine(64, 69, 72, 76), chorusLine(62, 67, 71, 74), chorusLine(64, 66, 67, 69), ending], 32),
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
  {
    id: 'song_original_004',
    title: 'Luna de La',
    artist: 'Original de la app',
    isOriginal: true,
    rightsStatus: 'original',
    rightsNote: ORIGINAL_NOTE,
    difficulty: 1,
    tuningId: 'standard_e',
    tempoBpm: 64,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    skillsRequired: ['chord_Am', 'steady_pulse'],
    description: 'Una pieza tranquila con La menor (Am). Rasgueos hacia abajo y algunos compases que respiran.',
    howToPlay: ['Mantén la forma de La menor (Am) toda la pieza.', 'Rasguea desde la 5.ª cuerda: la 6.ª no suena en Am.', 'En los compases 5 y 7, rasguea solo en los pulsos 1 y 3.'],
    bars: lunaDeLa,
    embeddedContentAllowed: true,
    unlockedByLessonId: 'lesson_0006',
  },
  {
    id: 'song_original_005',
    title: 'Dos caminos',
    artist: 'Original de la app',
    isOriginal: true,
    rightsStatus: 'original',
    rightsNote: ORIGINAL_NOTE,
    difficulty: 2,
    tuningId: 'standard_e',
    tempoBpm: 60,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    skillsRequired: ['chord_Em', 'chord_Am', 'chord_change_Em_Am'],
    description: 'Tu primera pieza con cambios de acorde: Mi menor (Em) y La menor (Am) se van turnando.',
    howToPlay: ['En los compases 1 a 4, rasguea tres veces y usa el pulso 4 para cambiar de acorde con calma.', 'Del compás 5 al 8, cuatro rasgueos y cambio sin pausa.', 'Si te cuesta, elige la velocidad «Lenta».'],
    bars: dosCaminos,
    embeddedContentAllowed: true,
    unlockedByLessonId: 'lesson_0007',
  },
  {
    id: 'song_original_006',
    title: 'Vaivén',
    artist: 'Original de la app',
    isOriginal: true,
    rightsStatus: 'original',
    rightsNote: ORIGINAL_NOTE,
    difficulty: 2,
    tuningId: 'standard_e',
    tempoBpm: 66,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    skillsRequired: ['strum_down_up', 'chord_Em', 'chord_Am'],
    description: 'La mano como un péndulo: primero abajo-arriba con las cuerdas apagadas, después el patrón «abajo, abajo-arriba» con Em y Am.',
    howToPlay: ['Compases 1 y 2: cuerdas apagadas, abajo en cada clic y arriba entre clic y clic.', 'Desde el compás 3: abajo en 1, abajo-arriba en 2, abajo en 3, abajo-arriba en 4.', 'La mano no para nunca de moverse: cuando no toca, pasa por encima de las cuerdas sin rozarlas.'],
    bars: vaiven,
    embeddedContentAllowed: true,
    unlockedByLessonId: 'lesson_0008',
  },
  {
    id: 'song_trad_001',
    title: 'Drunken Sailor (El marinero borracho)',
    artist: 'Canción tradicional',
    isOriginal: false,
    rightsStatus: 'public_domain_verified',
    rightsNote: 'Saloma marinera tradicional anónima del siglo XIX: melodía y letra son de dominio público. El arreglo con Em y Am y la tablatura son propios de la app.',
    difficulty: 2,
    tuningId: 'standard_e',
    tempoBpm: 92,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    skillsRequired: ['chord_Em', 'chord_Am', 'chord_change_Em_Am'],
    description: 'Tu primera canción de verdad: una canción marinera que seguramente has oído. La app toca la melodía y tú la acompañas con La menor (Am) y Mi menor (Em).',
    howToPlay: ['Empieza en «Lenta»: la melodía suena contigo y la letra va apareciendo.', 'Cada acorde dura dos compases, salvo al final de cada estrofa: «Early in the» es Em y «morning» es Am.', 'Cuatro rasgueos hacia abajo por compás. Cuando te salga, pasa a «Media» y luego a «Original».'],
    bars: marinero,
    melody: marineroMelody,
    embeddedContentAllowed: true,
    unlockedByLessonId: 'lesson_0009',
  },
];

export function getSong(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id);
}
