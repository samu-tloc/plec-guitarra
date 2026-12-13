import type { Lesson, Level } from '../../types/content';

export const LESSONS: Lesson[] = [
  {
    id: 'lesson_0001',
    levelId: 'level_0',
    order: 1,
    title: 'Conoce tu guitarra',
    goal: 'Hoy conocerás las partes de tu guitarra y harás sonar tu primera cuerda.',
    durationMinutes: 5,
    prerequisites: [],
    skills: ['guitar_parts', 'string_names', 'single_notes'],
    xp: 10,
    steps: [
      {
        type: 'explain',
        title: 'Las partes que vas a usar',
        illustration: 'guitar_parts',
        terms: ['mastil', 'traste', 'cuerda'],
        body: [
          'Tu guitarra tiene un cuerpo (la parte ancha), un mástil (la parte larga) y una pala con clavijas al final, que sirven para afinar.',
          'Sobre el cuerpo están las pastillas: unos imanes que «escuchan» las cuerdas y mandan el sonido al amplificador.',
          'La mano que pulsa (la derecha si eres diestro) toca junto a las pastillas. La otra mano pisa las cuerdas sobre el mástil.',
        ],
      },
      {
        type: 'multiple_choice',
        question: '¿Dónde pones los dedos de la mano que pisa las cuerdas?',
        illustration: 'guitar_parts',
        options: [
          { id: 'mastil', label: 'En el mástil, entre los trastes' },
          { id: 'cuerpo', label: 'En el cuerpo, junto a las pastillas' },
          { id: 'pala', label: 'En la pala, junto a las clavijas' },
        ],
        correctId: 'mastil',
        explanation: 'Los dedos pisan las cuerdas en el mástil, justo detrás de una barrita metálica (un traste).',
        skillId: 'guitar_parts',
      },
      {
        type: 'explain',
        title: 'Seis cuerdas, de la 6.ª a la 1.ª',
        illustration: 'strings',
        terms: ['nota'],
        body: [
          'Las cuerdas se cuentan al revés de lo que parece: la 6.ª es la más gruesa (la que te queda más arriba al sujetar la guitarra) y la 1.ª la más fina.',
          'Cada cuerda al aire suena a una nota: Mi, La, Re, Sol, Si, Mi. En inglés: E, A, D, G, B, E.',
          'No hace falta memorizarlo hoy. Lo irás aprendiendo tocando.',
        ],
      },
      {
        type: 'multiple_choice',
        question: '¿Cuál es la 6.ª cuerda?',
        illustration: 'strings',
        options: [
          { id: 'gruesa', label: 'La más gruesa (Mi grave · E)' },
          { id: 'fina', label: 'La más fina (Mi agudo · E)' },
          { id: 'centro', label: 'La del centro (Sol · G)' },
        ],
        correctId: 'gruesa',
        explanation: 'La 6.ª es la más gruesa y la más grave: Mi grave (E).',
        skillId: 'string_names',
      },
      {
        type: 'explain',
        title: 'Sujeta la púa y la guitarra',
        illustration: 'pick_grip',
        terms: ['pua', 'al_aire'],
        body: [
          'Sujeta la púa entre la yema del pulgar y el lateral del índice, dejando asomar solo la punta.',
          'Sentado, apoya la guitarra en la pierna derecha, con el mástil un poco hacia arriba. Hombros sueltos: si notas tensión, para y respira.',
          'Toca la 6.ª cuerda al aire con un movimiento corto de muñeca, hacia abajo.',
        ],
      },
      {
        type: 'play_notes',
        title: 'Tu primer sonido',
        instruction: 'Toca la 6.ª cuerda al aire (la más gruesa) y déjala sonar.',
        targets: [{ string: 6, fret: 0 }],
        skillId: 'single_notes',
      },
    ],
  },
  {
    id: 'lesson_0002',
    levelId: 'level_0',
    order: 2,
    title: 'Afina tu guitarra',
    goal: 'Hoy dejarás tus seis cuerdas afinadas, para que todo lo que toques suene bien.',
    durationMinutes: 5,
    prerequisites: ['lesson_0001'],
    skills: ['tuning'],
    xp: 10,
    steps: [
      {
        type: 'explain',
        title: 'Por qué afinar',
        illustration: 'volume_safety',
        terms: ['afinar'],
        body: [
          'Las cuerdas se destensan con el uso y los cambios de temperatura. Afinar antes de tocar es como calentar antes de correr.',
          'Gira la clavija despacio, un poco cada vez. Si apretar mucho no cambia nada, comprueba que giras la clavija de la cuerda correcta.',
          'Cuida tus oídos: empieza con el amplificador bajo y súbelo poco a poco.',
        ],
      },
      { type: 'tuner', title: 'Afina las seis cuerdas', intro: 'Toca una cuerda al aire cada vez. La app te dirá si está grave (tensa un poco la cuerda) o aguda (aflójala un poco).' },
    ],
  },
  {
    id: 'lesson_0003',
    levelId: 'level_0',
    order: 3,
    title: 'Tus primeras notas',
    goal: 'Hoy tocarás notas sueltas y leerás tu primera tablatura.',
    durationMinutes: 8,
    prerequisites: ['lesson_0002'],
    skills: ['single_notes', 'tablature_basics'],
    xp: 15,
    steps: [
      {
        type: 'play_notes',
        title: 'Grave y menos grave',
        instruction: 'Toca la 6.ª cuerda al aire y después la 5.ª al aire. Una nota limpia cada vez.',
        targets: [
          { string: 6, fret: 0 },
          { string: 5, fret: 0 },
        ],
        skillId: 'single_notes',
      },
      {
        type: 'explain',
        title: 'Cómo se lee una tablatura',
        illustration: 'tab_explained',
        terms: ['tablatura'],
        body: [
          'Una tablatura tiene seis líneas, una por cuerda. Ojo: la línea de arriba es la 1.ª cuerda (la más fina) y la de abajo la 6.ª (la más gruesa).',
          'El número dice qué traste pisar. Un 0 significa tocar la cuerda al aire.',
          'Se lee de izquierda a derecha, como un texto.',
        ],
      },
      {
        type: 'multiple_choice',
        question: 'En una tablatura ves un 0 en la línea de abajo. ¿Qué tocas?',
        illustration: 'tab_explained',
        options: [
          { id: 'sexta_aire', label: 'La 6.ª cuerda al aire' },
          { id: 'primera_aire', label: 'La 1.ª cuerda al aire' },
          { id: 'nada', label: 'Nada: el 0 es un silencio' },
        ],
        correctId: 'sexta_aire',
        explanation: 'La línea de abajo es la 6.ª cuerda, y el 0 significa al aire.',
        skillId: 'tablature_basics',
      },
      {
        type: 'play_notes',
        title: 'Lee y toca',
        instruction: 'Toca lo que dice la tablatura: 4.ª cuerda al aire y después 3.ª cuerda al aire.',
        targets: [
          { string: 4, fret: 0 },
          { string: 3, fret: 0 },
        ],
        skillId: 'tablature_basics',
      },
      { type: 'play_song', songId: 'song_original_001', intro: 'Ya puedes tocar tu primera pieza: un paseo por las seis cuerdas al aire.', skillId: 'single_notes' },
    ],
  },
  {
    id: 'lesson_0004',
    levelId: 'level_0',
    order: 4,
    title: 'Tu primer ritmo',
    goal: 'Hoy tocarás a tempo con el metrónomo y acompañarás tu primera pieza.',
    durationMinutes: 8,
    prerequisites: ['lesson_0003'],
    skills: ['steady_pulse', 'muted_strum'],
    xp: 20,
    steps: [
      {
        type: 'explain',
        title: 'Pulso, tempo y compás',
        terms: ['pulso', 'tempo', 'compas', 'metronomo'],
        body: [
          'Casi toda la música tiene un latido regular: el pulso. Su velocidad es el tempo y se mide en BPM (pulsos por minuto).',
          'Los pulsos se agrupan de 4 en 4: «UNO, dos, tres, cuatro». Cada grupo es un compás. El «UNO» suena un poco más fuerte.',
        ],
      },
      {
        type: 'explain',
        title: 'El rasgueo apagado',
        illustration: 'muted_strum',
        terms: ['rasgueo'],
        body: [
          'Apoya los dedos de la mano izquierda sobre las cuerdas, sin apretar: así las apagas.',
          'Ahora pasa la púa por todas las cuerdas hacia abajo. Debe sonar «chk», sin notas. Es el sonido del ritmo puro.',
        ],
      },
      {
        type: 'rhythm_practice',
        title: 'Cuatro «chk» por compás',
        instruction: 'Rasguea con las cuerdas apagadas en cada clic, durante 8 compases. Cuenta en voz alta: UNO, dos, tres, cuatro.',
        bpm: 60,
        beatsPerBar: 4,
        bars: 8,
        strum: 'muted',
        skillId: 'steady_pulse',
      },
      { type: 'play_song', songId: 'song_original_002', intro: 'Ahora, tu primer acompañamiento: nota grave en el «UNO» y «chk» en el resto.', skillId: 'muted_strum' },
    ],
  },
  {
    id: 'lesson_0005',
    levelId: 'level_1',
    order: 5,
    title: 'Tu primer acorde: Mi menor',
    goal: 'Hoy tocarás tu primer acorde, Mi menor (Em), y acompañarás una pieza con él.',
    durationMinutes: 10,
    prerequisites: ['lesson_0004'],
    skills: ['chord_Em', 'steady_pulse'],
    xp: 20,
    steps: [
      {
        type: 'explain',
        title: 'Qué es un acorde',
        terms: ['acorde'],
        body: [
          'Un acorde son varias notas sonando a la vez. Con la mano izquierda haces una forma y con la derecha rasgueas.',
          'Mi menor se escribe Em en notación internacional: E = Mi, y la «m» minúscula = menor. Suena algo melancólico.',
          'Solo necesita dos dedos. Por eso es el mejor primer acorde.',
        ],
      },
      {
        type: 'chord_shape',
        chordId: 'Em',
        instruction: 'Coloca los dedos como en el diagrama y toca cuerda a cuerda, de la 6.ª a la 1.ª.',
        checklist: [
          'Dedo medio en el traste 2 de la 5.ª cuerda.',
          'Dedo anular en el traste 2 de la 4.ª cuerda.',
          'Las seis cuerdas suenan sin zumbidos ni notas apagadas.',
        ],
        skillId: 'chord_Em',
      },
      {
        type: 'rhythm_practice',
        title: 'Em a tempo',
        instruction: 'Rasguea Mi menor (Em) hacia abajo en cada clic durante 4 compases.',
        bpm: 60,
        beatsPerBar: 4,
        bars: 4,
        strum: 'chord',
        chordId: 'Em',
        skillId: 'chord_Em',
      },
      { type: 'play_song', songId: 'song_original_003', intro: 'Tu primera pieza con acorde: «Primera luz».', skillId: 'chord_Em' },
    ],
  },
];

export const LEVELS: Level[] = [
  {
    id: 'level_0',
    title: 'Nivel 0 · Primer contacto',
    subtitle: 'Conocer la guitarra y tocar desde el primer día',
    lessonIds: ['lesson_0001', 'lesson_0002', 'lesson_0003', 'lesson_0004'],
    comingSoon: [],
  },
  {
    id: 'level_1',
    title: 'Nivel 1 · Acordes y acompañamientos',
    subtitle: 'Mi menor, La menor y tus primeras canciones',
    lessonIds: ['lesson_0005'],
    comingSoon: ['La menor (Am)', 'Cambios entre Em y Am', 'Rasgueo abajo-arriba'],
  },
  {
    id: 'level_2',
    title: 'Nivel 2 · Primeros riffs',
    subtitle: 'Notas pisadas, tablatura y metrónomo',
    lessonIds: [],
    comingSoon: ['Pisar el traste 2 y el 3', 'Tu primer riff de una cuerda', 'Riff de dos cuerdas'],
  },
];

export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function isLessonUnlocked(lesson: Lesson, completed: Record<string, unknown>): boolean {
  return lesson.prerequisites.every((p) => p in completed);
}

/** Siguiente lección recomendada: la primera desbloqueada y no completada. */
export function nextLesson(completed: Record<string, unknown>): Lesson | undefined {
  return [...LESSONS].sort((a, b) => a.order - b.order).find((l) => !(l.id in completed) && isLessonUnlocked(l, completed));
}
