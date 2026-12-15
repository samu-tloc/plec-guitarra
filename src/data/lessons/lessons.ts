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
  {
    id: 'lesson_0006',
    levelId: 'level_1',
    order: 6,
    title: 'Tu segundo acorde: La menor',
    goal: 'Hoy tocarás La menor (Am), el compañero perfecto de Mi menor.',
    durationMinutes: 10,
    prerequisites: ['lesson_0005'],
    skills: ['chord_Am', 'steady_pulse'],
    xp: 20,
    steps: [
      {
        type: 'explain',
        title: 'La menor se parece a Mi menor',
        terms: ['acorde'],
        body: [
          'La menor se escribe Am: A = La, y la «m» = menor. Suena igual de melancólico que Em, pero un poco más agudo.',
          'Truco: la forma de Em, bajada una cuerda. El dedo medio y el anular siguen en el traste 2, pero en la 4.ª y la 3.ª cuerda. Y se añade el índice en el traste 1 de la 2.ª cuerda.',
          'En Am la 6.ª cuerda no suena: empieza el rasgueo en la 5.ª.',
        ],
      },
      {
        type: 'multiple_choice',
        question: '¿Qué cuerda NO tocas en La menor (Am)?',
        options: [
          { id: 'sexta', label: 'La 6.ª, la más gruesa' },
          { id: 'primera', label: 'La 1.ª, la más fina' },
          { id: 'ninguna', label: 'Se tocan las seis' },
        ],
        correctId: 'sexta',
        explanation: 'En Am se rasguea desde la 5.ª cuerda (La al aire). La 6.ª se queda sin tocar.',
        skillId: 'chord_Am',
      },
      {
        type: 'chord_shape',
        chordId: 'Am',
        instruction: 'Coloca los dedos como en el diagrama y toca cuerda a cuerda, de la 5.ª a la 1.ª.',
        checklist: [
          'Índice en el traste 1 de la 2.ª cuerda.',
          'Dedo medio en el traste 2 de la 4.ª cuerda y anular en el traste 2 de la 3.ª.',
          'Suenan cinco cuerdas limpias; la 1.ª no queda apagada por la palma.',
        ],
        skillId: 'chord_Am',
      },
      {
        type: 'rhythm_practice',
        title: 'Am a tempo',
        instruction: 'Rasguea La menor (Am) hacia abajo en cada clic durante 4 compases, desde la 5.ª cuerda.',
        bpm: 60,
        beatsPerBar: 4,
        bars: 4,
        strum: 'chord',
        chordId: 'Am',
        skillId: 'chord_Am',
      },
      { type: 'play_song', songId: 'song_original_004', intro: 'Una pieza tranquila para que La menor se quede en tus dedos: «Luna de La».', skillId: 'chord_Am' },
    ],
  },
  {
    id: 'lesson_0007',
    levelId: 'level_1',
    order: 7,
    title: 'Cambia de Em a Am',
    goal: 'Hoy pasarás de Mi menor a La menor sin parar la música.',
    durationMinutes: 10,
    prerequisites: ['lesson_0006'],
    skills: ['chord_change_Em_Am', 'chord_Em', 'chord_Am'],
    xp: 25,
    steps: [
      {
        type: 'explain',
        title: 'El secreto de los cambios',
        body: [
          'Cambiar de acorde a tiempo es lo que convierte dos acordes en una canción. Al principio cuesta a todo el mundo: es normal.',
          'De Em a Am, el medio y el anular se mueven juntos, como un bloque, una cuerda hacia abajo. Después cae el índice.',
          'Mueve los dedos antes de que llegue el «UNO» del compás siguiente, aunque el último rasgueo suene a cuerdas al aire. Es mejor llegar a tiempo que llegar perfecto.',
        ],
      },
      {
        type: 'multiple_choice',
        question: 'Al pasar de Em a Am, ¿qué hacen el dedo medio y el anular?',
        options: [
          { id: 'bloque', label: 'Bajan juntos una cuerda, como un bloque' },
          { id: 'traste', label: 'Suben un traste en la misma cuerda' },
          { id: 'sueltan', label: 'Se levantan y no se usan' },
        ],
        correctId: 'bloque',
        explanation: 'Medio y anular siguen en el traste 2 y bajan una cuerda: de la 5.ª y 4.ª a la 4.ª y 3.ª. Luego se añade el índice.',
        skillId: 'chord_change_Em_Am',
      },
      {
        type: 'chord_shape',
        chordId: 'Em',
        instruction: 'Ejercicio sin ritmo: forma Em, cuenta hasta 2, cambia a Am, cuenta hasta 2 y vuelve. Repite 10 veces, sin rasguear.',
        checklist: [
          'Medio y anular se mueven juntos.',
          'He hecho 10 cambios seguidos.',
          'Los últimos cambios me han salido sin mirar la mano.',
        ],
        skillId: 'chord_change_Em_Am',
      },
      { type: 'play_song', songId: 'song_original_005', intro: 'Ahora con ritmo. Primero con un pulso libre para cambiar y después sin pausa: «Dos caminos».', skillId: 'chord_change_Em_Am' },
    ],
  },
  {
    id: 'lesson_0008',
    levelId: 'level_1',
    order: 8,
    title: 'Rasgueo abajo-arriba',
    goal: 'Hoy tu mano derecha se moverá como un péndulo y el ritmo sonará mucho más vivo.',
    durationMinutes: 10,
    prerequisites: ['lesson_0007'],
    skills: ['strum_down_up', 'steady_pulse'],
    xp: 25,
    steps: [
      {
        type: 'explain',
        title: 'La mano como un péndulo',
        illustration: 'muted_strum',
        terms: ['rasgueo', 'pulso'],
        body: [
          'Hasta ahora has rasgueado solo hacia abajo. Ahora la mano también tocará al volver hacia arriba.',
          'Cuenta «1 y 2 y 3 y 4 y». En los números la mano baja (↓). En cada «y» sube (↑). Siempre igual, como un péndulo.',
          'Hacia arriba basta con rozar las cuerdas más finas: suena más suave y es normal.',
        ],
      },
      {
        type: 'multiple_choice',
        question: 'Cuentas «1 y 2 y». ¿Qué hace la mano en cada «y»?',
        options: [
          { id: 'arriba', label: 'Sube y toca hacia arriba (↑)' },
          { id: 'abajo', label: 'Baja otra vez (↓)' },
          { id: 'para', label: 'Se queda quieta' },
        ],
        correctId: 'arriba',
        explanation: 'Abajo en los números y arriba en las «y». La mano no se para nunca.',
        skillId: 'strum_down_up',
      },
      {
        type: 'explain',
        title: 'Cuando no toca, la mano sigue',
        body: [
          'El patrón que vas a tocar es «abajo, abajo-arriba, abajo, abajo-arriba».',
          'En los huecos la mano sigue moviéndose, pero pasa por encima de las cuerdas sin tocarlas. Así nunca pierdes el ritmo.',
          'Empieza en velocidad «Lenta». La velocidad llega sola con la repetición.',
        ],
      },
      { type: 'play_song', songId: 'song_original_006', intro: 'Primero con las cuerdas apagadas, después con Em y Am: «Vaivén».', skillId: 'strum_down_up' },
    ],
  },
  {
    id: 'lesson_0009',
    levelId: 'level_1',
    order: 9,
    title: 'Tu primera canción de verdad',
    goal: 'Hoy acompañarás una canción conocida de principio a fin, con melodía y letra.',
    durationMinutes: 12,
    prerequisites: ['lesson_0008'],
    skills: ['first_song', 'chord_change_Em_Am'],
    xp: 30,
    steps: [
      {
        type: 'explain',
        title: 'Una canción con 200 años',
        body: [
          '«Drunken Sailor» es una canción marinera tradicional: los marineros la cantaban para trabajar a la vez. Nadie sabe quién la compuso y es de dominio público.',
          'La app tocará la melodía y te mostrará la letra. Tú haces lo más importante: el acompañamiento con Am y Em.',
          'Normalmente se toca también con Sol (G), un acorde que aprenderás más adelante. Esta versión simplificada solo usa los dos acordes que ya conoces.',
        ],
      },
      {
        type: 'multiple_choice',
        question: 'Cuando suena «Early in the morning», ¿qué acordes tocas?',
        options: [
          { id: 'em_am', label: 'Em en «Early in the» y Am en «morning»' },
          { id: 'am_am', label: 'Am todo el rato' },
          { id: 'em_em', label: 'Em todo el rato' },
        ],
        correctId: 'em_am',
        explanation: 'Es el cambio rápido de la canción: un compás de Em y vuelta a Am para cerrar la frase.',
        skillId: 'first_song',
      },
      { type: 'play_song', songId: 'song_trad_001', intro: 'Empieza en «Lenta». Escucha la melodía, mira la letra y no pares aunque falle algún acorde.', skillId: 'first_song' },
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
    lessonIds: ['lesson_0005', 'lesson_0006', 'lesson_0007', 'lesson_0008', 'lesson_0009'],
    comingSoon: ['Repaso y retos con lo aprendido', 'Más canciones tradicionales con Em y Am'],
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
