import type { GlossaryTerm } from '../types/content';

/** Cada término se explica con palabras sencillas la primera vez que aparece. */
export const GLOSSARY: GlossaryTerm[] = [
  { id: 'cuerda', term: 'Cuerda', definition: 'Cada uno de los seis hilos metálicos. Se numeran de la 1.ª (la más fina) a la 6.ª (la más gruesa).' },
  { id: 'mastil', term: 'Mástil', definition: 'La parte larga y estrecha de la guitarra, por donde pasan las cuerdas y donde pones los dedos.' },
  { id: 'traste', term: 'Traste', definition: 'Las barritas metálicas que cruzan el mástil. También llamamos «traste 1, 2, 3…» al hueco entre dos barritas.' },
  { id: 'pua', term: 'Púa', definition: 'La pieza pequeña, normalmente de plástico, con la que pulsas las cuerdas. También se llama plectro.' },
  { id: 'al_aire', term: 'Al aire', definition: 'Tocar una cuerda sin pisarla con ningún dedo. En tablatura se escribe 0.' },
  { id: 'afinar', term: 'Afinar', definition: 'Girar las clavijas hasta que cada cuerda suene en su nota exacta. Una cuerda desafinada suena «rara» aunque la toques bien.' },
  { id: 'nota', term: 'Nota', definition: 'Un sonido con una altura concreta. Tienen nombre: Do, Re, Mi, Fa, Sol, La, Si (en inglés C, D, E, F, G, A, B).' },
  { id: 'tablatura', term: 'Tablatura', definition: 'Una forma de escribir música para guitarra: seis líneas que son las cuerdas y números que indican el traste que pisas.' },
  { id: 'pulso', term: 'Pulso', definition: 'El latido regular de la música, lo que marcarías con el pie.' },
  { id: 'tempo', term: 'Tempo', definition: 'La velocidad del pulso. Se mide en BPM: pulsos por minuto.' },
  { id: 'compas', term: 'Compás', definition: 'Un grupo de pulsos que se repite. Aquí usamos grupos de 4: «UNO, dos, tres, cuatro».' },
  { id: 'metronomo', term: 'Metrónomo', definition: 'Un aparato (aquí, dentro de la app) que hace «clic» en cada pulso para que no aceleres ni frenes.' },
  { id: 'rasgueo', term: 'Rasgueo', definition: 'Pasar la púa por varias cuerdas seguidas, de arriba abajo o de abajo arriba.' },
  { id: 'acorde', term: 'Acorde', definition: 'Varias notas que suenan a la vez. Con la mano izquierda haces una «forma» y con la derecha rasgueas.' },
  { id: 'riff', term: 'Riff', definition: 'Una frase corta de guitarra que se repite y da carácter a una canción.' },
];

export function getTerm(id: string): GlossaryTerm | undefined {
  return GLOSSARY.find((t) => t.id === id);
}
